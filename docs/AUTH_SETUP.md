# FAIRSHARE authentication setup

This branch requires npm install to regenerate package-lock.json before npm ci or deployment. Run npm install, npm run typecheck, npm run build.

Copy .env.example to .env.local; set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from Supabase Connect. Set both variables in Vercel. Never expose secret/service_role keys.

Google Cloud OAuth Web application: authorized redirect URI https://ymxjigcktsxvvkwpqlkk.supabase.co/auth/v1/callback. Set Client ID and Client Secret only in Supabase Authentication > Sign In / Providers > Google. Add http://localhost:3000/auth/callback and the exact deployed app /auth/callback URL in Supabase URL Configuration. Set Site URL to the deployment. For email magic links use the PKCE-compatible default email template, and configure SMTP for external recipients.

Auth is real once configured. Existing board and project data remain mock data until store integration. This branch is not yet build-tested. Do not merge or deploy until npm lockfile and authentication testing are complete.
