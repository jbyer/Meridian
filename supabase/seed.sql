-- Run after schema.sql to load the 15 launch targets.
insert into public.targets
  (name, stage, next_step, next_step_due, contact, category, offer, value_low, value_high, notes)
values
  ('NCBMP','Not started','Email about co-launch before the December conference','2026-12-02','CEO Jason Dunn','Planner network','Co-branded launch partner, revenue share, launch at December conference',null,null,'Credibility and planner supply, not cash. Conference is imminent.'),
  ('Greater Miami CVB','Not started','Verify contact on LinkedIn, send intro','2026-12-07','Connie Kinnard, SVP Multicultural Tourism & Development','CVB','Founding Destination Partner',10000,15000,'Runs Art of Black Miami. Strong first call.'),
  ('Philadelphia CVB (PHL Diversity)','Not started','Identify Executive Director, send intro','2026-12-07','Executive Director, PHL Diversity','CVB','Founding Destination Partner plus quarterly report',10000,15000,'FY2025: 19 events, 32,847 room nights.'),
  ('Visit Cincy','Not started','Send intro citing Omega Psi Phi Conclave impact','2026-12-07','Julie Kirkpatrick, Interim President and CEO','CVB','Founding Destination Partner',7500,15000,'Conclave: $43.25M, 50,025 room nights. New 700-room HQ hotel to fill.'),
  ('Choose Chicago','Not started','Identify diversity sales lead, send intro','2026-12-14','Diversity sales lead; CEO Kristen Reynolds','CVB','Founding Destination Partner, NCBMP 2027 tie-in',10000,15000,'Hosts NCBMP 2027.'),
  ('Destination DC','Not started','Identify convention sales lead, send intro','2026-12-14','Convention sales leadership; CEO Elliott L. Ferguson II','CVB','Founding Destination Partner',10000,15000,'Hosted Delta Sigma Theta 2025.'),
  ('Greater Birmingham CVB','Not started','Verify contact, send intro','2027-01-11','Cynthia F. Fuller, CFMP, NSM Ethnic, Fraternal, Religious','CVB','Founding Destination Partner',7500,7500,null),
  ('Little Rock CVB','Not started','Find current name for VP role, send intro','2027-01-11','VP Multicultural Sales and Development','CVB','Founding Destination Partner',7500,7500,'Contact came from older sources. Verify first.'),
  ('JPMorgan Chase','Not started','Research contact; pitch once 2 to 3 CVBs signed','2027-03-01','Advancing Black Pathways or Global Philanthropy','Corporate sponsor','Presenting sponsor',75000,150000,null),
  ('Delta Air Lines','Not started','Research contact; pitch with CVB traction','2027-03-01','Community engagement or sponsorships','Corporate sponsor','Official airline partner',50000,100000,null),
  ('Marriott or Hilton','Not started','Research contact; pitch with CVB traction','2027-03-01','VP Sales, association/SMERF segment','Hotel / travel','Official hotel partner plus data feed',25000,75000,null),
  ('Choice Hotels or Tripadvisor','Not started','Pitch report sponsorship once first report drafted','2027-03-01','Multicultural marketing (MMGY study sponsors)','Hotel / travel','Sponsor the Black Meetings Date and Demand Report',15000,40000,null),
  ('Blavity Inc. (AfroTech, Travel Noire)','Not started','Submit partnerships form','2027-02-01','Partnerships form; COO Jeff Nelson','Media','Syndication, ad revenue share, white-label calendar',null,null,'In-kind plus revenue share.'),
  ('ABFE','Not started','Request intro conversation','2027-02-01','Susan Taylor Batten, President and CEO','Philanthropy','Infrastructure framing, foundation introductions',null,null,'Grant pathway. Slow cycle; run in parallel.'),
  ('Knowland or Granicus Destinations (MINT+)','Not started','Open data-licensing talks after 12 months of data','2027-09-01','Partnerships or product','Data licensee','Data license for the Black meetings segment',25000,25000,'$25K+ per year (estimate).');
