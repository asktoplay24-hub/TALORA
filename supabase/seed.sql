-- Structural reference data only (no fake stats/users). Safe to edit or delete.
insert into public.subjects(slug,name_th,name_en) values
('math','คณิตศาสตร์','Mathematics'),('thai','ภาษาไทย','Thai Language'),('english','ภาษาอังกฤษ','English'),('science','วิทยาศาสตร์','Science'),('social','สังคมศึกษา','Social Studies')
on conflict(slug) do nothing;
