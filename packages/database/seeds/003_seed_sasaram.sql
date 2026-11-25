-- Synthetic staging fixtures. Explicit opt-in; never part of production migrations.
INSERT INTO public.users(id,clerk_user_id,phone_number,full_name,role)
VALUES ('00000000-0000-4000-8000-000000000001','fixture_owner','+910000000001','Staging organizer','organizer') ON CONFLICT DO NOTHING;
INSERT INTO public.organizations(id,clerk_org_id,owner_id,name,slug)
VALUES ('00000000-0000-4000-8000-000000000010','fixture_org','00000000-0000-4000-8000-000000000001','Genesis Fest staging','genesis-fest-staging') ON CONFLICT DO NOTHING;
INSERT INTO public.events(id,organization_id,slug,title,description,district,state,venue_name,venue_address,doors_open_at,starts_at,ends_at,status)
VALUES ('00000000-0000-4000-8000-000000000100','00000000-0000-4000-8000-000000000010','genesis-fest-staging','Genesis Fest 2026 (staging)','Synthetic pilot fixture','Rohtas','Bihar','Sasaram Ground Zero','Staging venue; confirm before launch','2026-12-20 15:00+05:30','2026-12-20 16:00+05:30','2026-12-20 22:00+05:30','upcoming') ON CONFLICT DO NOTHING;
INSERT INTO public.ticket_tiers(id,event_id,name,price_inr,total_capacity)
VALUES
('00000000-0000-4000-8000-000000000201','00000000-0000-4000-8000-000000000100','Early Bird',499,1000),
('00000000-0000-4000-8000-000000000202','00000000-0000-4000-8000-000000000100','General Admission',999,2500),
('00000000-0000-4000-8000-000000000203','00000000-0000-4000-8000-000000000100','VIP',2499,500),
('00000000-0000-4000-8000-000000000204','00000000-0000-4000-8000-000000000100','Squad',3499,500) ON CONFLICT DO NOTHING;
INSERT INTO public.gate_scanners(event_id,gate_id,gate_name,device_id)
SELECT '00000000-0000-4000-8000-000000000100', n, 'Gate ' || n, n FROM generate_series(1,4) n ON CONFLICT DO NOTHING;
