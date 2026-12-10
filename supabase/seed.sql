-- =====================================================================
-- Rankidoki : données d'amorçage (généré par scripts/build-seed.mjs)
-- À exécuter dans Supabase > SQL Editor APRÈS schema.sql.
-- Idempotent : les catégories/classements déjà présents (même slug) sont ignorés.
-- =====================================================================

-- Football
insert into categories (slug, slug_en, name_fr, name_en, description_fr, description_en, icon, color, sort_order, is_published) values ('football', 'football', 'Football', 'Football', 'Joueurs, clubs, buteurs, gardiens : qui est vraiment le meilleur ?', 'Players, clubs, strikers, keepers: who is truly the best?', '⚽', '#16a34a', 10, true) on conflict (slug) do nothing;
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-joueur-de-football-de-tous-les-temps', 'greatest-football-player-of-all-time', 'Meilleur joueur de football de tous les temps', 'Greatest football player of all time', null, null, true, true, 10, now(), 'seed' from categories where slug = 'football' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Lionel Messi', null, 'Argentine · 8 Ballons d''Or', 'Argentina · 8 Ballon d''Or', 1, 99.00),
  ('Pelé', null, 'Brésil · 3 Coupes du monde', 'Brazil · 3 World Cups', 2, 96.00),
  ('Diego Maradona', null, 'Argentine · Champion du monde 1986', 'Argentina · 1986 World Cup winner', 3, 93.00),
  ('Cristiano Ronaldo', null, 'Portugal · 5 Ballons d''Or', 'Portugal · 5 Ballon d''Or', 4, 90.00),
  ('Johan Cruyff', null, 'Pays-Bas · 3 Ballons d''Or', 'Netherlands · 3 Ballon d''Or', 5, 87.00),
  ('Zinédine Zidane', null, 'France · Champion du monde 1998', 'France · 1998 World Cup winner', 6, 84.00),
  ('Franz Beckenbauer', null, 'Allemagne · Le Kaiser', 'Germany · Der Kaiser', 7, 81.00),
  ('Alfredo Di Stéfano', null, 'Argentine/Espagne · 5 C1 d''affilée', 'Argentina/Spain · 5 straight European Cups', 8, 78.00),
  ('Ronaldo Nazário', null, 'Brésil · O Fenômeno', 'Brazil · O Fenômeno', 9, 75.00),
  ('Michel Platini', null, 'France · 3 Ballons d''Or', 'France · 3 Ballon d''Or', 10, 72.00),
  ('Ronaldinho', null, 'Brésil · Ballon d''Or 2005', 'Brazil · 2005 Ballon d''Or', 11, 69.00),
  ('Ferenc Puskás', null, 'Hongrie · Le Major galopant', 'Hungary · The Galloping Major', 12, 66.00),
  ('George Best', null, 'Irlande du Nord · Ballon d''Or 1968', 'Northern Ireland · 1968 Ballon d''Or', 13, 63.00),
  ('Marco van Basten', null, 'Pays-Bas · 3 Ballons d''Or', 'Netherlands · 3 Ballon d''Or', 14, 60.00),
  ('Kylian Mbappé', null, 'France · Champion du monde 2018', 'France · 2018 World Cup winner', 15, 57.00),
  ('Thierry Henry', null, 'France · Légende d''Arsenal', 'France · Arsenal legend', 16, 54.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-joueur-de-football-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-joueur-de-football-en-activite', 'best-active-football-player', 'Meilleur footballeur en activité', 'Best active football player', null, null, true, true, 20, now(), 'seed' from categories where slug = 'football' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Kylian Mbappé', null, 'France · Real Madrid', 'France · Real Madrid', 1, 99.00),
  ('Erling Haaland', null, 'Norvège · Manchester City', 'Norway · Manchester City', 2, 96.00),
  ('Lamine Yamal', null, 'Espagne · FC Barcelone', 'Spain · FC Barcelona', 3, 93.00),
  ('Jude Bellingham', null, 'Angleterre · Real Madrid', 'England · Real Madrid', 4, 90.00),
  ('Vinícius Júnior', null, 'Brésil · Real Madrid', 'Brazil · Real Madrid', 5, 87.00),
  ('Mohamed Salah', null, 'Égypte · Liverpool', 'Egypt · Liverpool', 6, 84.00),
  ('Ousmane Dembélé', null, 'France · Paris Saint-Germain', 'France · Paris Saint-Germain', 7, 81.00),
  ('Rodri', null, 'Espagne · Manchester City', 'Spain · Manchester City', 8, 78.00),
  ('Harry Kane', null, 'Angleterre · Bayern Munich', 'England · Bayern Munich', 9, 75.00),
  ('Lionel Messi', null, 'Argentine · Inter Miami', 'Argentina · Inter Miami', 10, 72.00),
  ('Cristiano Ronaldo', null, 'Portugal · Al-Nassr', 'Portugal · Al-Nassr', 11, 69.00),
  ('Pedri', null, 'Espagne · FC Barcelone', 'Spain · FC Barcelona', 12, 66.00),
  ('Florian Wirtz', null, 'Allemagne · Liverpool', 'Germany · Liverpool', 13, 63.00),
  ('Jamal Musiala', null, 'Allemagne · Bayern Munich', 'Germany · Bayern Munich', 14, 60.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-joueur-de-football-en-activite' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-buteur-de-tous-les-temps', 'greatest-goalscorer-of-all-time', 'Meilleur buteur de tous les temps', 'Greatest goalscorer of all time', null, null, true, false, 30, now(), 'seed' from categories where slug = 'football' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Cristiano Ronaldo', null, 'Portugal · Recordman de buts officiels', 'Portugal · All-time official goals record', 1, 99.00),
  ('Lionel Messi', null, 'Argentine · 91 buts en 2012', 'Argentina · 91 goals in 2012', 2, 96.00),
  ('Pelé', null, 'Brésil · Le Roi', 'Brazil · The King', 3, 93.00),
  ('Gerd Müller', null, 'Allemagne · Der Bomber', 'Germany · Der Bomber', 4, 90.00),
  ('Romário', null, 'Brésil · Le Baby Face Killer', 'Brazil · Baby Face Killer', 5, 87.00),
  ('Ferenc Puskás', null, 'Hongrie · 84 buts en 85 sélections', 'Hungary · 84 goals in 85 caps', 6, 84.00),
  ('Josef Bican', null, 'Autriche/Tchécoslovaquie · Machine à buts', 'Austria/Czechoslovakia · Goal machine', 7, 81.00),
  ('Ronaldo Nazário', null, 'Brésil · 15 buts en Coupe du monde', 'Brazil · 15 World Cup goals', 8, 78.00),
  ('Robert Lewandowski', null, 'Pologne · 41 buts en Bundesliga 2021', 'Poland · 41 Bundesliga goals in 2021', 9, 75.00),
  ('Eusébio', null, 'Portugal · La Panthère noire', 'Portugal · The Black Panther', 10, 72.00),
  ('Miroslav Klose', null, 'Allemagne · Record en Coupe du monde (16)', 'Germany · World Cup record (16)', 11, 69.00),
  ('Just Fontaine', null, 'France · 13 buts en un Mondial', 'France · 13 goals in one World Cup', 12, 66.00),
  ('Erling Haaland', null, 'Norvège · Record de buts en Premier League', 'Norway · Premier League season record', 13, 63.00),
  ('Thierry Henry', null, 'France · Meilleur buteur d''Arsenal', 'France · Arsenal''s top scorer', 14, 60.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-buteur-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-gardien-de-but-de-tous-les-temps', 'greatest-goalkeeper-of-all-time', 'Meilleur gardien de but de tous les temps', 'Greatest goalkeeper of all time', null, null, true, false, 40, now(), 'seed' from categories where slug = 'football' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Lev Yachine', 'Lev Yashin', 'URSS · Seul gardien Ballon d''Or', 'USSR · Only keeper to win the Ballon d''Or', 1, 99.00),
  ('Gianluigi Buffon', null, 'Italie · Champion du monde 2006', 'Italy · 2006 World Cup winner', 2, 96.00),
  ('Manuel Neuer', null, 'Allemagne · Le gardien-libéro', 'Germany · The sweeper-keeper', 3, 93.00),
  ('Iker Casillas', null, 'Espagne · San Iker', 'Spain · San Iker', 4, 90.00),
  ('Dino Zoff', null, 'Italie · Champion du monde à 40 ans', 'Italy · World Cup winner at 40', 5, 87.00),
  ('Peter Schmeichel', null, 'Danemark · Manchester United', 'Denmark · Manchester United', 6, 84.00),
  ('Gordon Banks', null, 'Angleterre · L''arrêt du siècle', 'England · The save of the century', 7, 81.00),
  ('Oliver Kahn', null, 'Allemagne · Der Titan', 'Germany · Der Titan', 8, 78.00),
  ('Sepp Maier', null, 'Allemagne · Le Chat d''Anzing', 'Germany · The Cat from Anzing', 9, 75.00),
  ('Thibaut Courtois', null, 'Belgique · Real Madrid', 'Belgium · Real Madrid', 10, 72.00),
  ('Edwin van der Sar', null, 'Pays-Bas · Ajax et Man United', 'Netherlands · Ajax and Man United', 11, 69.00),
  ('Fabien Barthez', null, 'France · Champion du monde 1998', 'France · 1998 World Cup winner', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-gardien-de-but-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-defenseur-de-tous-les-temps', 'greatest-defender-of-all-time', 'Meilleur défenseur de tous les temps', 'Greatest defender of all time', null, null, true, false, 50, now(), 'seed' from categories where slug = 'football' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Franz Beckenbauer', null, 'Allemagne · L''inventeur du libéro', 'Germany · Invented the libero', 1, 99.00),
  ('Paolo Maldini', null, 'Italie · 25 saisons au Milan', 'Italy · 25 seasons at Milan', 2, 96.00),
  ('Franco Baresi', null, 'Italie · Capitaine du grand Milan', 'Italy · Captain of the great Milan', 3, 93.00),
  ('Bobby Moore', null, 'Angleterre · Champion du monde 1966', 'England · 1966 World Cup winner', 4, 90.00),
  ('Sergio Ramos', null, 'Espagne · 4 Ligues des champions', 'Spain · 4 Champions Leagues', 5, 87.00),
  ('Cafu', null, 'Brésil · 3 finales de Coupe du monde', 'Brazil · 3 World Cup finals', 6, 84.00),
  ('Fabio Cannavaro', null, 'Italie · Ballon d''Or 2006', 'Italy · 2006 Ballon d''Or', 7, 81.00),
  ('Carles Puyol', null, 'Espagne · Capitaine du Barça', 'Spain · Barça captain', 8, 78.00),
  ('Virgil van Dijk', null, 'Pays-Bas · Liverpool', 'Netherlands · Liverpool', 9, 75.00),
  ('Roberto Carlos', null, 'Brésil · Le coup franc impossible', 'Brazil · The impossible free kick', 10, 72.00),
  ('Lilian Thuram', null, 'France · Le doublé de 1998', 'France · The 1998 semi-final brace', 11, 69.00),
  ('Marcel Desailly', null, 'France · Le Roc', 'France · The Rock', 12, 66.00),
  ('Philipp Lahm', null, 'Allemagne · Champion du monde 2014', 'Germany · 2014 World Cup winner', 13, 63.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-defenseur-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-club-de-football-de-tous-les-temps', 'greatest-football-club-of-all-time', 'Meilleur club de football de tous les temps', 'Greatest football club of all time', null, null, true, false, 60, now(), 'seed' from categories where slug = 'football' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Real Madrid', null, 'Espagne · 15 Ligues des champions', 'Spain · 15 Champions Leagues', 1, 99.00),
  ('AC Milan', null, 'Italie · 7 Ligues des champions', 'Italy · 7 Champions Leagues', 2, 96.00),
  ('FC Barcelone', 'FC Barcelona', 'Espagne · Més que un club', 'Spain · Més que un club', 3, 93.00),
  ('Bayern Munich', null, 'Allemagne · 6 Ligues des champions', 'Germany · 6 Champions Leagues', 4, 90.00),
  ('Liverpool FC', null, 'Angleterre · 6 Ligues des champions', 'England · 6 Champions Leagues', 5, 87.00),
  ('Ajax Amsterdam', null, 'Pays-Bas · Le football total', 'Netherlands · Total football', 6, 84.00),
  ('Manchester United', null, 'Angleterre · 20 titres de champion', 'England · 20 league titles', 7, 81.00),
  ('Juventus', null, 'Italie · La Vieille Dame', 'Italy · The Old Lady', 8, 78.00),
  ('Inter Milan', null, 'Italie · Le triplé 2010', 'Italy · The 2010 treble', 9, 75.00),
  ('Benfica', null, 'Portugal · Le club d''Eusébio', 'Portugal · Eusébio''s club', 10, 72.00),
  ('Santos FC', null, 'Brésil · Le club de Pelé', 'Brazil · Pelé''s club', 11, 69.00),
  ('Olympique de Marseille', null, 'France · À jamais les premiers (1993)', 'France · Forever the first (1993)', 12, 66.00),
  ('Paris Saint-Germain', null, 'France · Champion d''Europe 2025', 'France · 2025 European champion', 13, 63.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-club-de-football-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-club-de-football-actuel', 'best-football-club-right-now', 'Meilleur club de football actuel', 'Best football club right now', null, null, true, false, 70, now(), 'seed' from categories where slug = 'football' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Paris Saint-Germain', null, 'France · Ligue 1', 'France · Ligue 1', 1, 99.00),
  ('Real Madrid', null, 'Espagne · Liga', 'Spain · La Liga', 2, 96.00),
  ('Liverpool FC', null, 'Angleterre · Premier League', 'England · Premier League', 3, 93.00),
  ('Bayern Munich', null, 'Allemagne · Bundesliga', 'Germany · Bundesliga', 4, 90.00),
  ('FC Barcelone', 'FC Barcelona', 'Espagne · Liga', 'Spain · La Liga', 5, 87.00),
  ('Arsenal', null, 'Angleterre · Premier League', 'England · Premier League', 6, 84.00),
  ('Manchester City', null, 'Angleterre · Premier League', 'England · Premier League', 7, 81.00),
  ('Inter Milan', null, 'Italie · Serie A', 'Italy · Serie A', 8, 78.00),
  ('Chelsea', null, 'Angleterre · Premier League', 'England · Premier League', 9, 75.00),
  ('Atlético de Madrid', null, 'Espagne · Liga', 'Spain · La Liga', 10, 72.00),
  ('Naples', 'Napoli', 'Italie · Serie A', 'Italy · Serie A', 11, 69.00),
  ('Bayer Leverkusen', null, 'Allemagne · Bundesliga', 'Germany · Bundesliga', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-club-de-football-actuel' and not exists (select 1 from items i where i.ranking_id = r.id);

-- Tennis
insert into categories (slug, slug_en, name_fr, name_en, description_fr, description_en, icon, color, sort_order, is_published) values ('tennis', 'tennis', 'Tennis', 'Tennis', 'Les légendes de la petite balle jaune, des courts de Roland-Garros au Centre Court.', 'Legends of the yellow ball, from Roland-Garros to Centre Court.', '🎾', '#ca8a04', 20, true) on conflict (slug) do nothing;
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-joueur-de-tennis-de-tous-les-temps', 'greatest-male-tennis-player-of-all-time', 'Meilleur joueur de tennis de tous les temps', 'Greatest male tennis player of all time', null, null, true, true, 10, now(), 'seed' from categories where slug = 'tennis' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Novak Djokovic', null, 'Serbie · 24 Grands Chelems', 'Serbia · 24 Grand Slams', 1, 99.00),
  ('Rafael Nadal', null, 'Espagne · 14 Roland-Garros', 'Spain · 14 French Opens', 2, 96.00),
  ('Roger Federer', null, 'Suisse · 8 Wimbledon', 'Switzerland · 8 Wimbledons', 3, 93.00),
  ('Rod Laver', null, 'Australie · 2 Grands Chelems calendaires', 'Australia · 2 calendar Grand Slams', 4, 90.00),
  ('Pete Sampras', null, 'États-Unis · 14 Grands Chelems', 'USA · 14 Grand Slams', 5, 87.00),
  ('Björn Borg', null, 'Suède · 11 Grands Chelems', 'Sweden · 11 Grand Slams', 6, 84.00),
  ('Carlos Alcaraz', null, 'Espagne · Le prodige', 'Spain · The prodigy', 7, 81.00),
  ('Jannik Sinner', null, 'Italie · N°1 mondial', 'Italy · World No. 1', 8, 78.00),
  ('Andre Agassi', null, 'États-Unis · Golden Slam en carrière', 'USA · Career Golden Slam', 9, 75.00),
  ('John McEnroe', null, 'États-Unis · Le génie rebelle', 'USA · The rebel genius', 10, 72.00),
  ('Ivan Lendl', null, 'Tchécoslovaquie/États-Unis · 8 Grands Chelems', 'Czechoslovakia/USA · 8 Grand Slams', 11, 69.00),
  ('Jimmy Connors', null, 'États-Unis · 109 titres', 'USA · 109 titles', 12, 66.00),
  ('Andy Murray', null, 'Royaume-Uni · 2 titres olympiques', 'UK · 2 Olympic golds', 13, 63.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-joueur-de-tennis-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleure-joueuse-de-tennis-de-tous-les-temps', 'greatest-female-tennis-player-of-all-time', 'Meilleure joueuse de tennis de tous les temps', 'Greatest female tennis player of all time', null, null, true, false, 20, now(), 'seed' from categories where slug = 'tennis' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Serena Williams', null, 'États-Unis · 23 Grands Chelems', 'USA · 23 Grand Slams', 1, 99.00),
  ('Steffi Graf', null, 'Allemagne · Golden Slam 1988', 'Germany · 1988 Golden Slam', 2, 96.00),
  ('Martina Navrátilová', null, 'États-Unis · 9 Wimbledon', 'USA · 9 Wimbledons', 3, 93.00),
  ('Margaret Court', null, 'Australie · 24 Grands Chelems', 'Australia · 24 Grand Slams', 4, 90.00),
  ('Chris Evert', null, 'États-Unis · 7 Roland-Garros', 'USA · 7 French Opens', 5, 87.00),
  ('Monica Seles', null, 'Yougoslavie/États-Unis · 9 Grands Chelems', 'Yugoslavia/USA · 9 Grand Slams', 6, 84.00),
  ('Billie Jean King', null, 'États-Unis · Pionnière', 'USA · Pioneer', 7, 81.00),
  ('Justine Henin', null, 'Belgique · Le plus beau revers', 'Belgium · The finest backhand', 8, 78.00),
  ('Iga Świątek', null, 'Pologne · Reine de la terre battue', 'Poland · Queen of clay', 9, 75.00),
  ('Venus Williams', null, 'États-Unis · 5 Wimbledon', 'USA · 5 Wimbledons', 10, 72.00),
  ('Aryna Sabalenka', null, 'Biélorussie · N°1 mondiale', 'Belarus · World No. 1', 11, 69.00),
  ('Amélie Mauresmo', null, 'France · Wimbledon 2006', 'France · 2006 Wimbledon', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleure-joueuse-de-tennis-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-joueur-de-tennis-en-activite', 'best-active-tennis-player', 'Meilleur joueur de tennis en activité', 'Best active tennis player', null, null, true, false, 30, now(), 'seed' from categories where slug = 'tennis' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Jannik Sinner', null, 'Italie', 'Italy', 1, 99.00),
  ('Carlos Alcaraz', null, 'Espagne', 'Spain', 2, 96.00),
  ('Novak Djokovic', null, 'Serbie', 'Serbia', 3, 93.00),
  ('Alexander Zverev', null, 'Allemagne', 'Germany', 4, 90.00),
  ('Taylor Fritz', null, 'États-Unis', 'USA', 5, 87.00),
  ('Jack Draper', null, 'Royaume-Uni', 'UK', 6, 84.00),
  ('Daniil Medvedev', null, 'Russie', 'Russia', 7, 81.00),
  ('Casper Ruud', null, 'Norvège', 'Norway', 8, 78.00),
  ('Holger Rune', null, 'Danemark', 'Denmark', 9, 75.00),
  ('Arthur Fils', null, 'France', 'France', 10, 72.00),
  ('João Fonseca', null, 'Brésil', 'Brazil', 11, 69.00),
  ('Ben Shelton', null, 'États-Unis', 'USA', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-joueur-de-tennis-en-activite' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-joueur-de-tennis-francais-de-tous-les-temps', 'greatest-french-tennis-player-of-all-time', 'Meilleur joueur de tennis français de tous les temps', 'Greatest French tennis player of all time', null, null, true, false, 40, now(), 'seed' from categories where slug = 'tennis' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Henri Cochet', null, 'Mousquetaire · 7 Grands Chelems', 'Musketeer · 7 Grand Slams', 1, 99.00),
  ('René Lacoste', null, 'Mousquetaire · Le Crocodile', 'Musketeer · The Crocodile', 2, 96.00),
  ('Yannick Noah', null, 'Roland-Garros 1983', '1983 French Open', 3, 93.00),
  ('Jean Borotra', null, 'Mousquetaire · Le Basque bondissant', 'Musketeer · The Bounding Basque', 4, 90.00),
  ('Jo-Wilfried Tsonga', null, 'Finaliste Open d''Australie 2008', '2008 Australian Open finalist', 5, 87.00),
  ('Gaël Monfils', null, 'Le showman', 'The showman', 6, 84.00),
  ('Richard Gasquet', null, 'Le plus beau revers à une main', 'The finest one-handed backhand', 7, 81.00),
  ('Henri Leconte', null, 'Finaliste Roland-Garros 1988', '1988 French Open finalist', 8, 78.00),
  ('Guy Forget', null, 'Coupe Davis 1991', '1991 Davis Cup', 9, 75.00),
  ('Arthur Fils', null, 'La relève', 'The next generation', 10, 72.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-joueur-de-tennis-francais-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'plus-beau-revers-a-une-main', 'most-beautiful-one-handed-backhand', 'Plus beau revers à une main', 'Most beautiful one-handed backhand', null, null, true, false, 50, now(), 'seed' from categories where slug = 'tennis' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Roger Federer', null, 'Suisse', 'Switzerland', 1, 99.00),
  ('Stan Wawrinka', null, 'Suisse', 'Switzerland', 2, 96.00),
  ('Richard Gasquet', null, 'France', 'France', 3, 93.00),
  ('Justine Henin', null, 'Belgique', 'Belgium', 4, 90.00),
  ('Stefanos Tsitsipas', null, 'Grèce', 'Greece', 5, 87.00),
  ('Dominic Thiem', null, 'Autriche', 'Austria', 6, 84.00),
  ('Grigor Dimitrov', null, 'Bulgarie', 'Bulgaria', 7, 81.00),
  ('Gustavo Kuerten', null, 'Brésil', 'Brazil', 8, 78.00),
  ('Pete Sampras', null, 'États-Unis', 'USA', 9, 75.00),
  ('Lorenzo Musetti', null, 'Italie', 'Italy', 10, 72.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'plus-beau-revers-a-une-main' and not exists (select 1 from items i where i.ranking_id = r.id);

-- Burgers à Paris
insert into categories (slug, slug_en, name_fr, name_en, description_fr, description_en, icon, color, sort_order, is_published) values ('burgers-a-paris', 'burgers-in-paris', 'Burgers à Paris', 'Burgers in Paris', 'Le match des burgers parisiens : adresses cultes, chaînes et smash burgers.', 'The Paris burger showdown: cult spots, chains and smash burgers.', '🍔', '#ea580c', 30, true) on conflict (slug) do nothing;
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-burger-de-paris', 'best-burger-in-paris', 'Meilleur burger de Paris', 'Best burger in Paris', null, null, true, true, 10, now(), 'seed' from categories where slug = 'burgers-a-paris' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Ferdi', null, '1er arr. · Le Mac Ferdi', '1st arr. · The Mac Ferdi', 1, 99.00),
  ('Le Ruisseau', null, '18e arr. · Burger de quartier culte', '18th arr. · Cult neighbourhood burger', 2, 96.00),
  ('Big Fernand', null, 'L''atelier du hamburgé', 'The French ''hamburgé'' workshop', 3, 93.00),
  ('Blend Hamburger', null, 'Burgers gourmets et pain maison', 'Gourmet burgers, house buns', 4, 90.00),
  ('PNY', null, 'Paris New York', 'Paris New York', 5, 87.00),
  ('Dumbo', null, '9e arr. · Smash burger', '9th arr. · Smash burger', 6, 84.00),
  ('Schwartz''s Deli', null, 'Le deli new-yorkais', 'The New York deli', 7, 81.00),
  ('Joe Allen', null, 'Les Halles · Institution', 'Les Halles · An institution', 8, 78.00),
  ('Bun Meat Bun', null, 'Burgers généreux', 'Generous burgers', 9, 75.00),
  ('Hank Burger', null, '100 % végétal', '100% plant-based', 10, 72.00),
  ('Bioburger', null, 'Burgers bio', 'Organic burgers', 11, 69.00),
  ('Les Burgers de Papa', null, 'Burgers au fromage français', 'Burgers with French cheese', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-burger-de-paris' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleure-chaine-de-burgers-en-france', 'best-burger-chain-in-france', 'Meilleure chaîne de burgers en France', 'Best burger chain in France', null, null, true, false, 20, now(), 'seed' from categories where slug = 'burgers-a-paris' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Five Guys', null, 'Américaine · Frites cajun', 'American · Cajun fries', 1, 99.00),
  ('Big Fernand', null, 'Française · Hamburgé', 'French · Hamburgé', 2, 96.00),
  ('Shake Shack', null, 'Américaine · ShackBurger', 'American · ShackBurger', 3, 93.00),
  ('Blend Hamburger', null, 'Française · Gourmet', 'French · Gourmet', 4, 90.00),
  ('PNY', null, 'Française · Paris New York', 'French · Paris New York', 5, 87.00),
  ('Burger King', null, 'Américaine · Whopper', 'American · Whopper', 6, 84.00),
  ('McDonald''s', null, 'Américaine · Big Mac', 'American · Big Mac', 7, 81.00),
  ('Bioburger', null, 'Française · Bio', 'French · Organic', 8, 78.00),
  ('Black & White Burger', null, 'Française · Halal', 'French · Halal', 9, 75.00),
  ('Steak ''n Shake', null, 'Américaine · Steakburgers', 'American · Steakburgers', 10, 72.00),
  ('Les Burgers de Papa', null, 'Française · Fromages AOP', 'French · PDO cheeses', 11, 69.00),
  ('Quick', null, 'Belge · Le Giant', 'Belgian · The Giant', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleure-chaine-de-burgers-en-france' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-burger-de-fast-food', 'best-fast-food-burger', 'Meilleur burger de fast-food', 'Best fast-food burger', null, null, true, false, 30, now(), 'seed' from categories where slug = 'burgers-a-paris' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Cheeseburger Five Guys', 'Five Guys Cheeseburger', 'Five Guys', 'Five Guys', 1, 99.00),
  ('ShackBurger', null, 'Shake Shack', 'Shake Shack', 2, 96.00),
  ('Whopper', null, 'Burger King', 'Burger King', 3, 93.00),
  ('Big Mac', null, 'McDonald''s', 'McDonald''s', 4, 90.00),
  ('Big Tasty', null, 'McDonald''s', 'McDonald''s', 5, 87.00),
  ('Giant', null, 'Quick', 'Quick', 6, 84.00),
  ('Royal Deluxe', null, 'McDonald''s', 'McDonald''s', 7, 81.00),
  ('Steakhouse', null, 'Burger King', 'Burger King', 8, 78.00),
  ('Long Chicken', null, 'Burger King', 'Burger King', 9, 75.00),
  ('McChicken', null, 'McDonald''s', 'McDonald''s', 10, 72.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-burger-de-fast-food' and not exists (select 1 from items i where i.ranking_id = r.id);

-- Films & Séries
insert into categories (slug, slug_en, name_fr, name_en, description_fr, description_en, icon, color, sort_order, is_published) values ('films-series', 'movies-tv-shows', 'Films & Séries', 'Movies & TV Shows', 'Chefs-d''œuvre du cinéma et séries cultes : votez pour vos favoris.', 'Film masterpieces and cult TV: vote for your favourites.', '🎬', '#dc2626', 40, true) on conflict (slug) do nothing;
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-film-de-tous-les-temps', 'greatest-movie-of-all-time', 'Meilleur film de tous les temps', 'Greatest movie of all time', null, null, true, true, 10, now(), 'seed' from categories where slug = 'films-series' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Le Parrain', 'The Godfather', 'Francis Ford Coppola · 1972', 'Francis Ford Coppola · 1972', 1, 99.00),
  ('Les Évadés', 'The Shawshank Redemption', 'Frank Darabont · 1994', 'Frank Darabont · 1994', 2, 96.00),
  ('Pulp Fiction', null, 'Quentin Tarantino · 1994', 'Quentin Tarantino · 1994', 3, 93.00),
  ('The Dark Knight', null, 'Christopher Nolan · 2008', 'Christopher Nolan · 2008', 4, 90.00),
  ('2001 : l''Odyssée de l''espace', '2001: A Space Odyssey', 'Stanley Kubrick · 1968', 'Stanley Kubrick · 1968', 5, 87.00),
  ('Le Parrain 2', 'The Godfather Part II', 'Francis Ford Coppola · 1974', 'Francis Ford Coppola · 1974', 6, 84.00),
  ('La Liste de Schindler', 'Schindler''s List', 'Steven Spielberg · 1993', 'Steven Spielberg · 1993', 7, 81.00),
  ('Fight Club', null, 'David Fincher · 1999', 'David Fincher · 1999', 8, 78.00),
  ('Forrest Gump', null, 'Robert Zemeckis · 1994', 'Robert Zemeckis · 1994', 9, 75.00),
  ('Inception', null, 'Christopher Nolan · 2010', 'Christopher Nolan · 2010', 10, 72.00),
  ('Le Seigneur des anneaux : Le Retour du roi', 'The Lord of the Rings: The Return of the King', 'Peter Jackson · 2003', 'Peter Jackson · 2003', 11, 69.00),
  ('Interstellar', null, 'Christopher Nolan · 2014', 'Christopher Nolan · 2014', 12, 66.00),
  ('Les Affranchis', 'Goodfellas', 'Martin Scorsese · 1990', 'Martin Scorsese · 1990', 13, 63.00),
  ('Star Wars : L''Empire contre-attaque', 'Star Wars: The Empire Strikes Back', 'Irvin Kershner · 1980', 'Irvin Kershner · 1980', 14, 60.00),
  ('Gladiator', null, 'Ridley Scott · 2000', 'Ridley Scott · 2000', 15, 57.00),
  ('Scarface', null, 'Brian De Palma · 1983', 'Brian De Palma · 1983', 16, 54.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-film-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleure-serie-de-tous-les-temps', 'greatest-tv-show-of-all-time', 'Meilleure série de tous les temps', 'Greatest TV show of all time', null, null, true, true, 20, now(), 'seed' from categories where slug = 'films-series' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Breaking Bad', null, 'AMC · 2008-2013', 'AMC · 2008-2013', 1, 99.00),
  ('Les Soprano', 'The Sopranos', 'HBO · 1999-2007', 'HBO · 1999-2007', 2, 96.00),
  ('The Wire', null, 'HBO · 2002-2008', 'HBO · 2002-2008', 3, 93.00),
  ('Game of Thrones', null, 'HBO · 2011-2019', 'HBO · 2011-2019', 4, 90.00),
  ('Succession', null, 'HBO · 2018-2023', 'HBO · 2018-2023', 5, 87.00),
  ('Friends', null, 'NBC · 1994-2004', 'NBC · 1994-2004', 6, 84.00),
  ('Better Call Saul', null, 'AMC · 2015-2022', 'AMC · 2015-2022', 7, 81.00),
  ('Chernobyl', null, 'HBO · 2019', 'HBO · 2019', 8, 78.00),
  ('Mad Men', null, 'AMC · 2007-2015', 'AMC · 2007-2015', 9, 75.00),
  ('True Detective (saison 1)', 'True Detective (season 1)', 'HBO · 2014', 'HBO · 2014', 10, 72.00),
  ('The Office (US)', null, 'NBC · 2005-2013', 'NBC · 2005-2013', 11, 69.00),
  ('Peaky Blinders', null, 'BBC · 2013-2022', 'BBC · 2013-2022', 12, 66.00),
  ('Le Bureau des légendes', 'The Bureau', 'Canal+ · 2015-2020', 'Canal+ · 2015-2020', 13, 63.00),
  ('Stranger Things', null, 'Netflix · 2016-2025', 'Netflix · 2016-2025', 14, 60.00),
  ('Kaamelott', null, 'M6 · 2005-2009', 'M6 · 2005-2009', 15, 57.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleure-serie-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-film-francais-de-tous-les-temps', 'greatest-french-movie-of-all-time', 'Meilleur film français de tous les temps', 'Greatest French movie of all time', null, null, true, false, 30, now(), 'seed' from categories where slug = 'films-series' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Intouchables', 'The Intouchables', 'Nakache & Toledano · 2011', 'Nakache & Toledano · 2011', 1, 99.00),
  ('La Haine', null, 'Mathieu Kassovitz · 1995', 'Mathieu Kassovitz · 1995', 2, 96.00),
  ('Le Fabuleux Destin d''Amélie Poulain', 'Amélie', 'Jean-Pierre Jeunet · 2001', 'Jean-Pierre Jeunet · 2001', 3, 93.00),
  ('Les 400 Coups', 'The 400 Blows', 'François Truffaut · 1959', 'François Truffaut · 1959', 4, 90.00),
  ('La Grande Vadrouille', null, 'Gérard Oury · 1966', 'Gérard Oury · 1966', 5, 87.00),
  ('Le Dîner de cons', 'The Dinner Game', 'Francis Veber · 1998', 'Francis Veber · 1998', 6, 84.00),
  ('Les Tontons flingueurs', 'Monsieur Gangster', 'Georges Lautner · 1963', 'Georges Lautner · 1963', 7, 81.00),
  ('La Grande Illusion', 'Grand Illusion', 'Jean Renoir · 1937', 'Jean Renoir · 1937', 8, 78.00),
  ('Un prophète', 'A Prophet', 'Jacques Audiard · 2009', 'Jacques Audiard · 2009', 9, 75.00),
  ('Le Père Noël est une ordure', 'Santa Claus Is a Stinker', 'Jean-Marie Poiré · 1982', 'Jean-Marie Poiré · 1982', 10, 72.00),
  ('Les Visiteurs', 'The Visitors', 'Jean-Marie Poiré · 1993', 'Jean-Marie Poiré · 1993', 11, 69.00),
  ('OSS 117 : Le Caire, nid d''espions', 'OSS 117: Cairo, Nest of Spies', 'Michel Hazanavicius · 2006', 'Michel Hazanavicius · 2006', 12, 66.00),
  ('Léon', 'Léon: The Professional', 'Luc Besson · 1994', 'Luc Besson · 1994', 13, 63.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-film-francais-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-realisateur-de-tous-les-temps', 'greatest-film-director-of-all-time', 'Meilleur réalisateur de tous les temps', 'Greatest film director of all time', null, null, true, false, 40, now(), 'seed' from categories where slug = 'films-series' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Stanley Kubrick', null, '2001, Shining, Orange mécanique', '2001, The Shining, A Clockwork Orange', 1, 99.00),
  ('Alfred Hitchcock', null, 'Psychose, Vertigo', 'Psycho, Vertigo', 2, 96.00),
  ('Martin Scorsese', null, 'Taxi Driver, Les Affranchis', 'Taxi Driver, Goodfellas', 3, 93.00),
  ('Steven Spielberg', null, 'Les Dents de la mer, E.T.', 'Jaws, E.T.', 4, 90.00),
  ('Francis Ford Coppola', null, 'Le Parrain, Apocalypse Now', 'The Godfather, Apocalypse Now', 5, 87.00),
  ('Akira Kurosawa', null, 'Les Sept Samouraïs', 'Seven Samurai', 6, 84.00),
  ('Christopher Nolan', null, 'Inception, Oppenheimer', 'Inception, Oppenheimer', 7, 81.00),
  ('Quentin Tarantino', null, 'Pulp Fiction, Kill Bill', 'Pulp Fiction, Kill Bill', 8, 78.00),
  ('Orson Welles', null, 'Citizen Kane', 'Citizen Kane', 9, 75.00),
  ('Federico Fellini', null, 'La dolce vita, 8½', 'La Dolce Vita, 8½', 10, 72.00),
  ('Sergio Leone', null, 'Il était une fois dans l''Ouest', 'Once Upon a Time in the West', 11, 69.00),
  ('Denis Villeneuve', null, 'Dune, Premier Contact', 'Dune, Arrival', 12, 66.00),
  ('François Truffaut', null, 'Les 400 Coups', 'The 400 Blows', 13, 63.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-realisateur-de-tous-les-temps' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-film-d-animation', 'greatest-animated-movie', 'Meilleur film d''animation', 'Greatest animated movie', null, null, true, false, 50, now(), 'seed' from categories where slug = 'films-series' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Le Voyage de Chihiro', 'Spirited Away', 'Hayao Miyazaki · 2001', 'Hayao Miyazaki · 2001', 1, 99.00),
  ('Le Roi lion', 'The Lion King', 'Disney · 1994', 'Disney · 1994', 2, 96.00),
  ('Toy Story', null, 'Pixar · 1995', 'Pixar · 1995', 3, 93.00),
  ('Spider-Man : New Generation', 'Spider-Man: Into the Spider-Verse', 'Sony · 2018', 'Sony · 2018', 4, 90.00),
  ('WALL-E', null, 'Pixar · 2008', 'Pixar · 2008', 5, 87.00),
  ('Là-haut', 'Up', 'Pixar · 2009', 'Pixar · 2009', 6, 84.00),
  ('Mon voisin Totoro', 'My Neighbor Totoro', 'Hayao Miyazaki · 1988', 'Hayao Miyazaki · 1988', 7, 81.00),
  ('Princesse Mononoké', 'Princess Mononoke', 'Hayao Miyazaki · 1997', 'Hayao Miyazaki · 1997', 8, 78.00),
  ('Ratatouille', null, 'Pixar · 2007', 'Pixar · 2007', 9, 75.00),
  ('Shrek', null, 'DreamWorks · 2001', 'DreamWorks · 2001', 10, 72.00),
  ('Coco', null, 'Pixar · 2017', 'Pixar · 2017', 11, 69.00),
  ('Vice-versa', 'Inside Out', 'Pixar · 2015', 'Pixar · 2015', 12, 66.00),
  ('Le Tombeau des lucioles', 'Grave of the Fireflies', 'Isao Takahata · 1988', 'Isao Takahata · 1988', 13, 63.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-film-d-animation' and not exists (select 1 from items i where i.ranking_id = r.id);

-- Vins
insert into categories (slug, slug_en, name_fr, name_en, description_fr, description_en, icon, color, sort_order, is_published) values ('vins', 'wines', 'Vins', 'Wines', 'Grands crus, maisons de Champagne, appellations : le palais du peuple contre celui de l''IA.', 'Grands crus, Champagne houses, appellations: the people''s palate vs the AI''s.', '🍷', '#9f1239', 50, true) on conflict (slug) do nothing;
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-grand-vin-de-bordeaux', 'best-bordeaux-grand-vin', 'Meilleur grand vin de Bordeaux', 'Best Bordeaux grand vin', null, null, true, true, 10, now(), 'seed' from categories where slug = 'vins' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Pétrus', null, 'Pomerol', 'Pomerol', 1, 99.00),
  ('Château Lafite Rothschild', null, 'Pauillac · 1er grand cru classé', 'Pauillac · First growth', 2, 96.00),
  ('Château Latour', null, 'Pauillac · 1er grand cru classé', 'Pauillac · First growth', 3, 93.00),
  ('Château Margaux', null, 'Margaux · 1er grand cru classé', 'Margaux · First growth', 4, 90.00),
  ('Château Mouton Rothschild', null, 'Pauillac · 1er grand cru classé', 'Pauillac · First growth', 5, 87.00),
  ('Château Haut-Brion', null, 'Pessac-Léognan · 1er grand cru classé', 'Pessac-Léognan · First growth', 6, 84.00),
  ('Château Cheval Blanc', null, 'Saint-Émilion', 'Saint-Émilion', 7, 81.00),
  ('Château Ausone', null, 'Saint-Émilion', 'Saint-Émilion', 8, 78.00),
  ('Le Pin', null, 'Pomerol', 'Pomerol', 9, 75.00),
  ('Château d''Yquem', null, 'Sauternes · 1er cru supérieur', 'Sauternes · Superior first growth', 10, 72.00),
  ('Château Lafleur', null, 'Pomerol', 'Pomerol', 11, 69.00),
  ('Château Palmer', null, 'Margaux · 3e grand cru classé', 'Margaux · Third growth', 12, 66.00),
  ('Château Léoville Las Cases', null, 'Saint-Julien · 2e grand cru classé', 'Saint-Julien · Second growth', 13, 63.00),
  ('Château Figeac', null, 'Saint-Émilion', 'Saint-Émilion', 14, 60.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-grand-vin-de-bordeaux' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleure-maison-de-champagne', 'best-champagne-house', 'Meilleure maison de Champagne', 'Best Champagne house', null, null, true, true, 20, now(), 'seed' from categories where slug = 'vins' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Krug', null, 'Reims', 'Reims', 1, 99.00),
  ('Salon', null, 'Le Mesnil-sur-Oger', 'Le Mesnil-sur-Oger', 2, 96.00),
  ('Dom Pérignon', null, 'Épernay', 'Épernay', 3, 93.00),
  ('Louis Roederer (Cristal)', null, 'Reims', 'Reims', 4, 90.00),
  ('Jacques Selosse', null, 'Avize · Vigneron', 'Avize · Grower', 5, 87.00),
  ('Bollinger', null, 'Aÿ', 'Aÿ', 6, 84.00),
  ('Pol Roger', null, 'Épernay', 'Épernay', 7, 81.00),
  ('Taittinger', null, 'Reims', 'Reims', 8, 78.00),
  ('Billecart-Salmon', null, 'Mareuil-sur-Aÿ', 'Mareuil-sur-Aÿ', 9, 75.00),
  ('Ruinart', null, 'Reims · La plus ancienne maison', 'Reims · The oldest house', 10, 72.00),
  ('Veuve Clicquot', null, 'Reims', 'Reims', 11, 69.00),
  ('Philipponnat (Clos des Goisses)', null, 'Mareuil-sur-Aÿ', 'Mareuil-sur-Aÿ', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleure-maison-de-champagne' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-grand-cru-de-bourgogne', 'best-burgundy-grand-cru', 'Meilleur grand cru de Bourgogne', 'Best Burgundy grand cru', null, null, true, false, 30, now(), 'seed' from categories where slug = 'vins' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Romanée-Conti', null, 'Vosne-Romanée · Monopole DRC', 'Vosne-Romanée · DRC monopole', 1, 99.00),
  ('La Tâche', null, 'Vosne-Romanée · Monopole DRC', 'Vosne-Romanée · DRC monopole', 2, 96.00),
  ('Musigny', null, 'Chambolle-Musigny', 'Chambolle-Musigny', 3, 93.00),
  ('Chambertin', null, 'Gevrey-Chambertin', 'Gevrey-Chambertin', 4, 90.00),
  ('Montrachet', null, 'Puligny / Chassagne · Blanc', 'Puligny / Chassagne · White', 5, 87.00),
  ('Richebourg', null, 'Vosne-Romanée', 'Vosne-Romanée', 6, 84.00),
  ('Clos de Tart', null, 'Morey-Saint-Denis · Monopole', 'Morey-Saint-Denis · Monopole', 7, 81.00),
  ('Chambertin-Clos de Bèze', null, 'Gevrey-Chambertin', 'Gevrey-Chambertin', 8, 78.00),
  ('Corton-Charlemagne', null, 'Aloxe-Corton · Blanc', 'Aloxe-Corton · White', 9, 75.00),
  ('Bonnes-Mares', null, 'Chambolle / Morey', 'Chambolle / Morey', 10, 72.00),
  ('Clos de Vougeot', null, 'Vougeot', 'Vougeot', 11, 69.00),
  ('Échezeaux', null, 'Flagey-Échezeaux', 'Flagey-Échezeaux', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-grand-cru-de-bourgogne' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleure-region-viticole-francaise', 'best-french-wine-region', 'Meilleure région viticole française', 'Best French wine region', null, null, true, false, 40, now(), 'seed' from categories where slug = 'vins' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Bourgogne', 'Burgundy', 'Pinot noir & chardonnay', 'Pinot noir & chardonnay', 1, 99.00),
  ('Bordeaux', null, 'Cabernet & merlot', 'Cabernet & merlot', 2, 96.00),
  ('Champagne', null, 'Les bulles', 'The bubbles', 3, 93.00),
  ('Vallée du Rhône', 'Rhône Valley', 'Syrah & grenache', 'Syrah & grenache', 4, 90.00),
  ('Alsace', null, 'Riesling & gewurztraminer', 'Riesling & gewurztraminer', 5, 87.00),
  ('Vallée de la Loire', 'Loire Valley', 'Chenin & sauvignon', 'Chenin & sauvignon', 6, 84.00),
  ('Languedoc-Roussillon', null, 'Le grand Sud', 'The deep South', 7, 81.00),
  ('Provence', null, 'Le rosé', 'Rosé country', 8, 78.00),
  ('Jura', null, 'Vin jaune', 'Vin jaune', 9, 75.00),
  ('Beaujolais', null, 'Gamay', 'Gamay', 10, 72.00),
  ('Sud-Ouest', 'South West', 'Madiran, Cahors, Jurançon', 'Madiran, Cahors, Jurançon', 11, 69.00),
  ('Corse', 'Corsica', 'Niellucciu & vermentinu', 'Niellucciu & vermentinu', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleure-region-viticole-francaise' and not exists (select 1 from items i where i.ranking_id = r.id);
insert into rankings (category_id, slug, slug_en, title_fr, title_en, description_fr, description_en, is_published, is_featured, sort_order, ai_generated_at, ai_model) select id, 'meilleur-cepage-rouge', 'best-red-grape-variety', 'Meilleur cépage rouge', 'Best red grape variety', null, null, true, false, 50, now(), 'seed' from categories where slug = 'vins' on conflict (slug) do nothing;
insert into items (ranking_id, name, name_en, description_fr, description_en, ai_rank, ai_score)
select r.id, v.name, v.name_en, v.description_fr, v.description_en, v.ai_rank, v.ai_score
from rankings r, (values
  ('Pinot noir', null, 'Bourgogne', 'Burgundy', 1, 99.00),
  ('Cabernet sauvignon', null, 'Bordeaux, Napa', 'Bordeaux, Napa', 2, 96.00),
  ('Nebbiolo', null, 'Barolo, Barbaresco', 'Barolo, Barbaresco', 3, 93.00),
  ('Syrah', null, 'Rhône nord, Australie', 'Northern Rhône, Australia', 4, 90.00),
  ('Merlot', null, 'Pomerol, Saint-Émilion', 'Pomerol, Saint-Émilion', 5, 87.00),
  ('Grenache', null, 'Châteauneuf-du-Pape', 'Châteauneuf-du-Pape', 6, 84.00),
  ('Sangiovese', null, 'Toscane', 'Tuscany', 7, 81.00),
  ('Tempranillo', null, 'Rioja', 'Rioja', 8, 78.00),
  ('Cabernet franc', null, 'Loire, Saint-Émilion', 'Loire, Saint-Émilion', 9, 75.00),
  ('Malbec', null, 'Cahors, Mendoza', 'Cahors, Mendoza', 10, 72.00),
  ('Gamay', null, 'Beaujolais', 'Beaujolais', 11, 69.00),
  ('Mourvèdre', null, 'Bandol', 'Bandol', 12, 66.00)
) as v(name, name_en, description_fr, description_en, ai_rank, ai_score)
where r.slug = 'meilleur-cepage-rouge' and not exists (select 1 from items i where i.ranking_id = r.id);

