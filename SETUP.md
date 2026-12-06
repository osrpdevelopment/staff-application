# Orange State RolePlay recruitment setup

1. Create a Supabase project. Run supabase/schema.sql in its SQL editor once.
2. In Authentication, disable public signups and create each recruiter's email/password account. Add each authorized user's UUID with: insert into public.recruiters(user_id) values ('USER_UUID');
3. Set config.js to the project's URL and publishable key (never service-role key).
4. Install Supabase CLI, link the project and deploy: supabase functions deploy submit-application --no-verify-jwt
5. Set server-side secrets via Supabase dashboard or CLI: DISCORD_WEBHOOK_URL (rotate the previously shared webhook first), SITE_ORIGIN=https://osrpdevelopment.github.io. Never commit webhook credentials.
6. GitHub Settings > Pages > Deploy from a branch > main > /(root). Expected site: https://osrpdevelopment.github.io/staff-application/
7. Test with a fictional applicant, verify Discord link, recruiter login, private image access, and rejection of underage or incomplete submissions. Delete test data afterward.

Before public launch: add server-side CAPTCHA/rate limiting, establish data retention/deletion rules, confirm screenshot privacy, and test file validation. AI detection is not integrated; reviewers must use their own screening process and verify flags manually. Discord alerts are best-effort; failed alerts remain visible in the dashboard. Review status changes are saved in the dashboard, not sent to Discord.