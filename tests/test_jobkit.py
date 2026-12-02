import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import hashlib

spec=importlib.util.spec_from_file_location('jobkit',Path(__file__).resolve().parents[1]/'scripts/jobkit.py')
kit=importlib.util.module_from_spec(spec);spec.loader.exec_module(kit)

class Workflow(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.w=Path(self.tmp.name)/'private';kit.init(self.w)
    def tearDown(self): self.tmp.cleanup()
    def source(self,name,data):
        p=Path(self.tmp.name)/name;kit.write(p,data);return p
    def profile(self,auto=False,dem=None):
        p=kit.read(kit.ROOT/'assets/profile-template.json');p['identity'].update(name='Test Applicant',application_email='applicant@example.com');p['resume']['confirmed']=True
        grants={k:False for k in kit.PERMISSIONS};grants.update(save_profile=True,auto_submit=auto,use_computer=True)
        return self.source('setup.json',{'profile':p,'permissions':{'grants':grants,'max_submissions_per_day':1},'demographics':dem or {}})
    def job(self,req='1'):
        return kit.upsert(self.w,self.source('job.json',{'company':'Fictional Employer','role':'Analyst','url':'https://example.com/jobs/'+req,'requisition':req}))['id']
    def review(self,jid):
        (self.w/'resumes/test.pdf').write_bytes(b'%PDF-test-fixture-not-a-real-resume')
        with kit.connect(self.w) as db:
            j=kit.loadjob(db,jid);j['resume']='resumes/test.pdf';kit.putjob(db,j)
        r=kit.read(kit.ROOT/'assets/review-template.json')
        for k in ('official_posting_verified','matches_search','eligibility_verified','facts_verified','resume_one_page_verified','form_reviewed','host_allows_submission'):r[k]=True
        r.update(job_id=jid,permission_revision=kit.read(self.w/'permissions.json')['revision'],resume_sha256=hashlib.sha256((self.w/'resumes/test.pdf').read_bytes()).hexdigest(),answer_evidence={'name':'fictional test confirmation'})
        return self.source('review.json',r)
    def test_blank_permissions(self):self.assertFalse(any(kit.read(self.w/'permissions.json')['grants'].values()))
    def test_legacy_setup_defaults_and_pause(self):
        kit.update_permissions(self.w,self.source('pause.json',{'paused':True}),'user paused')
        path=self.profile(True)
        bundle=kit.read(path)
        bundle['permissions']['grants']={k:bundle['permissions']['grants'][k] for k in kit.LEGACY_PERMISSIONS}
        kit.write(path,bundle)
        kit.import_profile(self.w,path,'user imported existing setup')
        state=kit.read(self.w/'permissions.json')
        self.assertTrue(state['paused'])
        self.assertFalse(any(state['grants'][k] for k in ('use_computer','share_address','obsidian_export','read_chat_history')))
        self.assertEqual(kit.read(self.w/'sources.json'),[])

    def test_private_export_uses_current_permissions_and_rejects_stale_import(self):
        with self.assertRaisesRegex(ValueError, 'reuse is off'):
            kit.export_setup(self.w)
        kit.import_profile(self.w, self.profile(True), 'Reviewed setup')
        exported = Path(kit.export_setup(self.w)['file'])
        self.assertEqual(exported.parent, self.w)
        before = kit.read(self.w/'profile.json')
        kit.update_permissions(self.w, self.source('revoke.json', {'grants':{'auto_submit':False}}), 'Revoked submission')
        with self.assertRaisesRegex(ValueError, 'Permissions changed'):
            kit.import_profile(self.w, exported, 'Reviewed an earlier export')
        self.assertEqual(kit.read(self.w/'profile.json'), before)
        self.assertFalse(kit.read(self.w/'permissions.json')['grants']['auto_submit'])

    def test_saved_optional_answers_have_independent_disclosure_grants(self):
        path = self.profile(auto=True, dem={'gender':'Fictional value', 'veteran_status':'Decline'})
        bundle = kit.read(path)
        grants = bundle['permissions']['grants']
        grants.update(save_demographics=True, disclose_gender=True, disclose_race_ethnicity=True)
        kit.write(path, bundle)
        with self.assertRaisesRegex(ValueError, 'race_ethnicity'):
            kit.import_profile(self.w, path, 'Reviewed')
        grants['disclose_race_ethnicity'] = False
        kit.write(path, bundle)
        kit.import_profile(self.w, path, 'Reviewed only gender disclosure')
        jid = self.job()
        review = self.review(jid)
        form = kit.read(review)
        for category in ['answer_demographics','disclose_veteran_status','disclose_gender']:
            form['consents_needed'] = [category]
            kit.write(review, form)
            self.assertEqual(kit.reserve(self.w, jid, review)['allowed'], category=='disclose_gender')

    def test_previous_permission_format_can_narrow_disclosure(self):
        path = self.profile(dem={'gender':'Fictional value','veteran_status':'Decline'})
        bundle = kit.read(path)
        grants = {k:bundle['permissions']['grants'][k] for k in kit.PROFILE_PERMISSIONS}
        grants.update(answer_demographics=True, save_demographics=True)
        bundle['permissions']['grants'] = grants
        kit.write(path, bundle)
        kit.import_profile(self.w, path, 'Previous setup')
        kit.update_permissions(self.w, self.source('revoke.json',{'grants':{'disclose_gender':False}}), 'Limit sharing')
        current = kit.read(self.w/'permissions.json')['grants']
        self.assertFalse(current['answer_demographics'])
        self.assertFalse(current['disclose_gender'])
        self.assertTrue(current['disclose_veteran_status'])
        self.assertFalse(current['disclose_race_ethnicity'])

    def test_work_search_import(self):
        path = self.profile()
        bundle = kit.read(path)
        search = bundle['profile']['search']
        for key in ('internationalStudentMode', 'targetWorkCountry', 'sponsorshipNeed', 'studentWorkPath', 'workAuthorizationToday'):
            del search[key]
        bundle['profile']['eligibility']['sponsorship'] = 'Legacy free text'
        kit.write(path, bundle)
        kit.import_profile(self.w, path, 'Reviewed legacy setup')
        saved = kit.read(self.w/'profile.json')['search']
        self.assertIs(saved['internationalStudentMode'], False)
        self.assertEqual(saved['sponsorshipNeed'], 'unknown')
        for mode, country, need in [('true', '', 'unknown'), (True, None, 'now'), (True, 'Exampleland', 'maybe')]:
            with self.subTest(mode=mode, country=country, need=need):
                search.update(internationalStudentMode=mode, targetWorkCountry=country, sponsorshipNeed=need)
                kit.write(path, bundle)
                with self.assertRaisesRegex(ValueError, 'search preferences'):
                    kit.import_profile(self.w, path, 'Reviewed setup')
                self.assertEqual(kit.read(self.w/'profile.json')['search'], saved)
        bundle['profile']['confirmed_at'] = kit.read(self.w/'profile.json')['confirmed_at']
        search.update(internationalStudentMode=True, targetWorkCountry=' Exampleland ', sponsorshipNeed='future')
        kit.write(path, bundle)
        kit.import_profile(self.w, path, 'Confirmed after reviewing')
        self.assertEqual(kit.read(self.w/'profile.json')['search']['targetWorkCountry'], 'Exampleland')

    def test_us_setup_preserves_confirmed_older_profile(self):
        setup = self.profile()
        original = kit.read(setup)
        search = original['profile']['search']
        del search['studentWorkPath'], search['workAuthorizationToday']
        search.update(internationalStudentMode=True, targetWorkCountry='Canada', sponsorshipNeed='none')
        original['profile']['confirmed_answers'] = {'permit': 'Reviewed Canadian work limits'}
        kit.write(setup, original)
        kit.import_profile(self.w, setup, 'Earlier review')
        saved = kit.read(self.w/'profile.json')
        permissions = kit.read(self.w/'permissions.json')

        fresh = kit.read(self.profile())
        fresh['profile']['search'].update(internationalStudentMode=True, targetWorkCountry='United States',
                                          workAuthorizationToday='no', studentWorkPath='opt')
        kit.write(setup, fresh)
        with self.assertRaisesRegex(ValueError, 'Existing confirmed profile'):
            kit.import_profile(self.w, setup, 'Reviewed a fresh download')
        self.assertEqual(kit.read(self.w/'profile.json'), saved)
        self.assertEqual(kit.read(self.w/'permissions.json'), permissions)

        fresh['profile'] = saved
        fresh['profile']['search'].update(internationalStudentMode=True, targetWorkCountry='United States',
                                          sponsorshipNeed='unknown', workAuthorizationToday='conditional', studentWorkPath='cpt')
        kit.write(setup, fresh)
        kit.import_profile(self.w, setup, 'Reviewed changed country and new answers')
        updated = kit.read(self.w/'profile.json')
        self.assertEqual(updated['confirmed_answers'], original['profile']['confirmed_answers'])
        self.assertEqual(updated['search']['sponsorshipNeed'], 'unknown')
        with self.assertRaisesRegex(ValueError, 'Existing confirmed profile'):
            kit.import_profile(self.w, setup, 'Stale bundle')

    def test_us_student_import_rejects_invalid_or_misplaced_answers(self):
        setup = self.profile()
        bundle = kit.read(setup)
        search = bundle['profile']['search']
        for patch in [dict(studentWorkPath='maybe'), dict(workAuthorizationToday=True),
                      dict(studentWorkPath='cpt', targetWorkCountry='Canada'),
                      dict(workAuthorizationToday='yes', internationalStudentMode=False)]:
            with self.subTest(patch=patch):
                bundle['profile']['search'] = dict(search, internationalStudentMode=True, targetWorkCountry='United States') | patch
                kit.write(setup, bundle)
                with self.assertRaisesRegex(ValueError, 'US student'):
                    kit.import_profile(self.w, setup, 'Fictional review')
                self.assertIsNone(kit.read(self.w/'profile.json')['confirmed_at'])

    def test_sponsorship_fit_by_period_and_evidence(self):
        profile = {'confirmed_at': 'reviewed', 'search': {'internationalStudentMode': True,
                   'targetWorkCountry': 'Exampleland'}}
        url = 'https://example.test/jobs/analyst'
        evidence = {'officialPostingVerified': True, 'postingUrl': url, 'country': 'Exampleland',
                    'quote': 'Sponsorship available to start. Future support is not offered.',
                    'now': 'available', 'future': 'unavailable'}
        job = {'url': url, 'workAuthorizationEvidence': evidence}
        for need, expected in [('now','compatible'), ('future','conflict'), ('none','compatible'), ('unknown','review')]:
            with self.subTest(need=need):
                profile['search']['sponsorshipNeed'] = need
                self.assertEqual(kit.sponsorship_fit(profile, job)[0], expected)
        profile['search']['sponsorshipNeed'] = 'none'
        no_support = dict(evidence, now='unavailable', quote='No employer sponsorship now or later.')
        self.assertEqual(kit.sponsorship_fit(profile, dict(job, workAuthorizationEvidence=no_support))[0], 'compatible')
        profile['search']['sponsorshipNeed'] = 'future'
        for patch in [{'country': 'Elsewhere'}, {'quote': '  '}, {'officialPostingVerified': 'true'},
                      {'postingUrl': url+'/other'}, {'postingUrl': 'not a URL'}, {'future': 'unknown'},
                      {'future': 'maybe'}, {'now': [], 'future': 'unavailable'}]:
            with self.subTest(patch=patch):
                self.assertEqual(kit.sponsorship_fit(profile, dict(job, workAuthorizationEvidence=evidence | patch))[0], 'review')
        profile['confirmed_at'] = None
        self.assertEqual(kit.sponsorship_fit(profile, job)[0], 'review')

    def test_discover_refresh_and_reserve_sponsorship(self):
        setup = self.profile(auto=True)
        bundle = kit.read(setup)
        bundle['profile']['search'].update(internationalStudentMode=True, targetWorkCountry='Exampleland',
                                           sponsorshipNeed='future')
        kit.write(setup, bundle)
        kit.import_profile(self.w, setup, 'Candidate reviewed country and future need')
        url = 'https://example.test/jobs/analyst'
        job = {'company': 'Example Company', 'role': 'Analyst', 'url': url}
        evidence = {'country': 'Exampleland', 'quote': 'No sponsorship now or later.',
                    'officialPostingVerified': True, 'postingUrl': url, 'now': 'unavailable', 'future': 'unavailable'}
        def discover():
            return kit.upsert(self.w, self.source('job.json', job))
        self.assertEqual(discover()['workAuthorizationFit'], 'review')
        job['workAuthorizationEvidence'] = evidence
        blocked = discover()
        self.assertEqual(blocked['workAuthorizationFit'], 'conflict')
        jid = blocked['id']
        review = self.review(jid)
        self.assertFalse(kit.reserve(self.w, jid, review)['allowed'])
        evidence.update(quote='Future sponsorship is available.', now='unknown', future='available')
        self.assertEqual(discover()['workAuthorizationFit'], 'compatible')
        self.assertFalse(kit.reserve(self.w, jid, review)['allowed'])
        checked = kit.read(review)
        checked['fit_evidence'] = {'workAuthorizationEvidence': evidence.copy()}
        kit.write(review, checked)
        evidence.update(quote='Sponsorship available for this position after hire.')
        discover()
        self.assertFalse(kit.reserve(self.w, jid, review)['allowed'])
        del job['workAuthorizationEvidence']
        self.assertEqual(discover()['workAuthorizationFit'], 'review')
        self.assertFalse(kit.reserve(self.w, jid, review)['allowed'])
        with kit.connect(self.w) as db:
            self.assertEqual(kit.loadjob(db, jid)['status'], 'Discovered')
            self.assertEqual(db.execute("SELECT COUNT(*) FROM events WHERE kind='submission_reserved'").fetchone()[0], 0)
        job['workAuthorizationEvidence'] = evidence
        discover()
        checked['fit_evidence']['workAuthorizationEvidence'] = evidence
        kit.write(review, checked)
        self.assertTrue(kit.reserve(self.w, jid, review)['allowed'])
        self.assertFalse(kit.reserve(self.w, jid, review)['allowed'])

    def test_computer_permission_precedes_submission(self):
        kit.import_profile(self.w,self.profile(True),'user setup')
        kit.update_permissions(self.w,self.source('changes.json',{'grants':{'use_computer':False}}),'revoked')
        jid=self.job()
        self.assertFalse(kit.reserve(self.w,jid,self.review(jid))['allowed'])

    def test_history_requires_named_conversations_and_can_be_revoked(self):
        path=self.profile(); bundle=kit.read(path)
        bundle['permissions']['grants']['read_chat_history']=True
        kit.write(path,bundle)
        with self.assertRaisesRegex(ValueError,'specific conversations'):
            kit.import_profile(self.w,path,'candidate selected history')
        bundle['profile']['scope_notes']={'history':'Only the inventory project chat'}
        kit.write(path,bundle); kit.import_profile(self.w,path,'candidate selected one chat')
        self.assertTrue(kit.read(self.w/'permissions.json')['grants']['read_chat_history'])
        kit.update_permissions(self.w,self.source('changes.json',{'grants':{'read_chat_history':False}}),'setup review ended')
        self.assertFalse(kit.read(self.w/'permissions.json')['grants']['read_chat_history'])

    def test_daily_cap_uses_local_midnight(self):
        from unittest.mock import patch
        path=self.profile(True); bundle=kit.read(path)
        bundle['profile']['search']['timezone']='America/New_York'; kit.write(path,bundle)
        kit.import_profile(self.w,path,'confirmed')
        first=self.job(); second=self.job('2')
        for when,jid,expected in [('2026-10-31T23:55:00+00:00',first,True),
                                  ('2026-11-01T01:05:00+00:00',second,False),
                                  ('2026-11-01T04:05:00+00:00',second,True)]:
            with patch.object(kit,'now',return_value=when):
                self.assertEqual(kit.reserve(self.w,jid,self.review(jid))['allowed'],expected)

    def test_permission_change_preserves_profile(self):
        kit.import_profile(self.w,self.profile(True),'test');before=kit.read(self.w/'profile.json');kit.update_permissions(self.w,self.source('changes.json',{'grants':{'auto_submit':False}}),'user revoked');self.assertEqual(before,kit.read(self.w/'profile.json'));self.assertFalse(kit.read(self.w/'permissions.json')['grants']['auto_submit'])
    def test_unknown_permission_rejected(self):
        with self.assertRaises(ValueError):kit.update_permissions(self.w,self.source('changes.json',{'grants':{'accept_offers':True}}),'test')
    def test_init_no_overwrite(self):
        with self.assertRaises(ValueError):kit.init(self.w)
    def test_no_demographic_storage_without_consent(self):
        with self.assertRaises(ValueError):kit.import_profile(self.w,self.profile(dem={'gender':'Test'}),'test user choice')
    def test_dedup_requisition(self):
        j=self.job();result=kit.upsert(self.w,self.source('second.json',{'company':'FICTIONAL EMPLOYER','role':'New title','url':'https://example.com/alternate','requisition':'1'}));self.assertEqual(j,result['id']);self.assertTrue(result['duplicate'])
    def test_tracking_url_canonicalization(self):self.assertEqual(kit.canonical('https://example.com/job?utm_source=board&id=3'),kit.canonical('https://example.com/job?id=3'))
    def test_no_secret_url(self):
        with self.assertRaises(ValueError):kit.canonical('https://user:password@example.com/job')
    def test_manual_mode_blocks(self):
        kit.import_profile(self.w,self.profile(),'test');j=self.job();self.assertFalse(kit.reserve(self.w,j,self.review(j))['allowed'])
    def test_stale_permissions(self):
        kit.import_profile(self.w,self.profile(True),'test');j=self.job();r=self.review(j);p=kit.read(self.w/'permissions.json');p['revision']='changed';kit.write(self.w/'permissions.json',p);self.assertFalse(kit.reserve(self.w,j,r)['allowed'])
    def test_changed_resume_blocks(self):
        kit.import_profile(self.w,self.profile(True),'test');j=self.job();r=self.review(j);(self.w/'resumes/test.pdf').write_bytes(b'changed');self.assertFalse(kit.reserve(self.w,j,r)['allowed'])
    def test_unknown_answers_block(self):
        kit.import_profile(self.w,self.profile(True),'test');j=self.job();f=self.review(j);r=kit.read(f);r['unknown_answers']=['availability'];kit.write(f,r);self.assertFalse(kit.reserve(self.w,j,f)['allowed'])
    def test_consent_block(self):
        kit.import_profile(self.w,self.profile(True),'test');j=self.job();f=self.review(j);r=kit.read(f);r['consents_needed']=['partner_sharing'];kit.write(f,r);self.assertFalse(kit.reserve(self.w,j,f)['allowed'])
    def test_pause_blocks(self):
        kit.import_profile(self.w,self.profile(True),'test');j=self.job();r=self.review(j);p=kit.read(self.w/'permissions.json');p['paused']=True;kit.write(self.w/'permissions.json',p);self.assertFalse(kit.reserve(self.w,j,r)['allowed'])
    def test_reservation_duplicate_and_daily_limit(self):
        kit.import_profile(self.w,self.profile(True),'test');j=self.job();r=self.review(j);self.assertTrue(kit.reserve(self.w,j,r)['allowed']);self.assertFalse(kit.reserve(self.w,j,r)['allowed']);j2=self.job('2');self.assertFalse(kit.reserve(self.w,j2,self.review(j2))['allowed'])
    def test_evidence_required(self):
        with self.assertRaises(ValueError):kit.transition(self.w,self.job(),'Submitted','')
    def test_email_event_dedup(self):
        j=self.job();kit.transition(self.w,j,'Interview','User scheduled','email-1');self.assertTrue(kit.transition(self.w,j,'Interview','User scheduled','email-1')['duplicate_event'])
    def test_submission_date_preserved(self):
        j=self.job();kit.transition(self.w,j,'Submitted','User confirmed');kit.transition(self.w,j,'Interview','Invitation');
        with kit.connect(self.w) as db:self.assertTrue(kit.loadjob(db,j)['submitted_at'])
    def test_no_uncertain_reset(self):
        kit.import_profile(self.w,self.profile(True),'test');j=self.job();kit.reserve(self.w,j,self.review(j))
        with self.assertRaises(ValueError):kit.transition(self.w,j,'Ready','try again')
    def test_csv_formula_injection_and_no_pii(self):
        j=self.job();kit.upsert(self.w,self.source('job.json',{'company':'Fictional Employer','role':'=1+1','url':'https://example.com/jobs/1','requisition':'1'}));kit.export(self.w);s=(self.w/'exports/applications.csv').read_text();self.assertIn("'=1+1",s);self.assertNotIn('application_email',s)

if __name__=='__main__':unittest.main()
