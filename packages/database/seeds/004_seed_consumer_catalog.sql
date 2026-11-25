-- Optional consumer discovery seed matching local web-consumer visual assets.
INSERT INTO public.users(id, clerk_user_id, phone_number, full_name, role)
VALUES ('00000000-0000-4000-8000-000000000001', 'fixture_owner', '+910000000001', 'Staging Organizer', 'organizer')
ON CONFLICT DO NOTHING;

INSERT INTO public.organizations(id, clerk_org_id, owner_id, name, slug)
VALUES ('00000000-0000-4000-8000-000000000010', 'fixture_org', '00000000-0000-4000-8000-000000000001', 'Tick8s District Live', 'tick8s-district-live')
ON CONFLICT DO NOTHING;

INSERT INTO public.events(
  id, organization_id, slug, title, description, district, state, venue_name, venue_address,
  doors_open_at, starts_at, ends_at, status, category, poster_url, hero_url, offer_label, is_featured, performers, tags, lat, lng
)
VALUES
(
  '11111111-1111-4111-8111-111111111111',
  '00000000-0000-4000-8000-000000000010',
  'genesis-fest-rohtas-after-dark',
  'Genesis Fest: Rohtas After Dark',
  'A full-volume district night with folk roots, electronic edges, and one open-air stage.',
  'Sasaram', 'Bihar', 'Sasaram Sports Stadium', 'GT Road Bypass, Sasaram, Rohtas',
  '2026-12-16 17:30+05:30', '2026-12-16 18:30+05:30', '2026-12-16 23:30+05:30',
  'upcoming', 'Music', '/assets/events/genesis.png', '/assets/hero/genesis.png',
  'Early Bird 20% Off', true, '["Aarav Collective","Sukhvinder Folk Lab","DJ Riya Rao"]'::jsonb,
  ARRAY['local','featured','today'], 24.9514, 84.0315
),
(
  '33333333-3333-4333-8333-333333333333',
  '00000000-0000-4000-8000-000000000010',
  'campus-laugh-circuit',
  'Campus Laugh Circuit',
  'Three comics, a student crowd, and an amphitheatre built for loud punchlines.',
  'Sasaram', 'Bihar', 'R-Mall Pocket Amphitheatre', 'Station Road, Sasaram, Rohtas',
  '2026-12-18 18:15+05:30', '2026-12-18 19:00+05:30', '2026-12-18 21:30+05:30',
  'upcoming', 'Comedy', '/assets/events/lmf.png', '/assets/hero/lmf.png',
  'Student ID ₹50 Off', true, '["Nisha Singh","Kunal Verma","The Hostel Roommates"]'::jsonb,
  ARRAY['local','college','campus','standups','tomorrow'], 24.9540, 84.0280
),
(
  '44444444-4444-4444-8444-444444444444',
  '00000000-0000-4000-8000-000000000010',
  'dandiya-on-the-maidan',
  'Dandiya On The Maidan',
  'Local colour, live percussion, and a wide-open dance floor for the whole family.',
  'Dehri-on-Sone', 'Bihar', 'Mali Ram Ground, Ward 5', 'Dehri-on-Sone, Rohtas',
  '2026-12-20 17:15+05:30', '2026-12-20 18:00+05:30', '2026-12-20 22:00+05:30',
  'upcoming', 'Fests', '/assets/events/unifyd.png', '/assets/hero/metamorphosis.png',
  NULL, true, '["Maa Beats","Rang Rasiya Crew"]'::jsonb,
  ARRAY['local','dandiya','weekend'], 24.9061, 84.1816
),
(
  '66666666-6666-4666-8666-666666666666',
  '00000000-0000-4000-8000-000000000010',
  'the-last-monsoon-play',
  'The Lost Monsoon Play',
  'A new Hindi play about a railway platform, a missed train, and a promise kept late.',
  'Gaya', 'Bihar', 'Raidas Rangmanch', 'Civil Lines, Gaya',
  '2026-12-24 16:15+05:30', '2026-12-24 17:00+05:30', '2026-12-24 20:00+05:30',
  'upcoming', 'Theatre', '/assets/events/world-tour.png', '/assets/hero/world-tour.png',
  NULL, true, '["Rang Sutra Ensemble","Meera Prasad"]'::jsonb,
  ARRAY['local','theatre'], 24.7914, 85.0002
),
(
  '77777777-7777-4777-8777-777777777777',
  '00000000-0000-4000-8000-000000000010',
  'chai-vinyl-open-decks',
  'Chai, Vinyl & Open Decks',
  'Small-batch food, old records, and a low-pressure evening for new city friends.',
  'Patna', 'Bihar', 'The Courtyard, Boring Road', 'Boring Road Crossing, Patna',
  '2026-12-18 16:30+05:30', '2026-12-18 17:00+05:30', '2026-12-18 22:00+05:30',
  'upcoming', 'Social Mixers', '/assets/hero/gemini-s0ms.png', '/assets/hero/gemini-s0ms.png',
  'First Chai Included', true, '["Kettle Club","Vinyl Bihar"]'::jsonb,
  ARRAY['local','tomorrow','food'], 25.5941, 85.1376
),
(
  '88888888-8888-4888-8888-888888888888',
  '00000000-0000-4000-8000-000000000010',
  'electro-dusk-bassline-yard',
  'Electro Dusk: Bassline Yard',
  'Sub-bass, live visuals, and strictly capped capacity with instant offline gate passes.',
  'Sasaram', 'Bihar', 'Sher Shah Maidan Annex', 'Maidan Road, Sasaram',
  '2026-12-26 19:15+05:30', '2026-12-26 20:00+05:30', '2026-12-27 01:00+05:30',
  'upcoming', 'Nightlife', '/assets/hero/gemini-1tee.png', '/assets/hero/gemini-1tee.png',
  'Squad 15% Off (4+)', false, '["VJ Aryan","DJ Riya Rao"]'::jsonb,
  ARRAY['local','nightlife','weekend'], 24.9501, 84.0340
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.ticket_tiers(id, event_id, name, description, price_inr, total_capacity, squad_min_qty, squad_discount_pct)
VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-4111-8111-111111111111', 'Early Bird', 'First wave entry · Offline QR pass', 499, 500, 4, 15),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '11111111-1111-4111-8111-111111111111', 'GA Floor', 'Main arena standing + F&B access', 999, 1200, 4, 15),
('cccccccc-cccc-4ccc-8ccc-cccccccccccc', '11111111-1111-4111-8111-111111111111', 'VIP Pit Pass', 'Front rail + express gate + lounge', 2499, 120, 4, 10),
('dddddddd-dddd-4ddd-8ddd-dddddddddddd', '33333333-3333-4333-8333-333333333333', 'Student Pass', 'Valid college/coaching ID · General seating', 299, 300, 4, 15),
('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', '44444444-4444-4444-8444-444444444444', 'Maidan Entry', 'Open dance floor + dandiya sticks', 199, 800, 4, 15),
('ffffffff-ffff-4fff-8fff-ffffffffffff', '66666666-6666-4666-8666-666666666666', 'Balcony Seat', 'Reserved auditorium seating', 199, 250, 4, 15),
('77777777-0001-4000-8000-000000000001', '77777777-7777-4777-8777-777777777777', 'Open Decks Entry', 'Includes first artisan chai', 99, 150, 4, 15),
('88888888-0001-4000-8000-000000000001', '88888888-8888-4888-8888-888888888888', 'Bassline Floor', 'Full night arena access', 449, 450, 4, 15)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.noc_clearances(event_id, authority, status)
VALUES
('11111111-1111-4111-8111-111111111111', 'sdo', 'approved'),
('33333333-3333-4333-8333-333333333333', 'police', 'approved')
ON CONFLICT DO NOTHING;
