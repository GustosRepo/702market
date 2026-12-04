create table public.market_locations (
  id text primary key default gen_random_uuid()::text,
  name text not null check (btrim(name) <> ''),
  tagline text not null,
  description text not null,
  image text not null,
  aliases text[] not null default '{}',
  sort_order bigint generated always as identity
);

create unique index market_locations_name_idx on public.market_locations (lower(btrim(name)));
alter table public.market_locations enable row level security;
revoke all on public.market_locations from public, anon, authenticated;
grant select on public.market_locations to anon, authenticated;
grant all on public.market_locations to service_role;
grant usage, select on sequence public.market_locations_sort_order_seq to service_role;
create policy "Public can read market locations" on public.market_locations for select using (true);

-- Events store venue names. Keep previous names searchable after a rename.
create function public.keep_market_location_alias() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.name <> new.name and not (old.name = any(new.aliases)) then
    new.aliases := array_append(new.aliases, old.name);
  end if;
  return new;
end;
$$;
create trigger keep_market_location_alias before update of name on public.market_locations
for each row execute function public.keep_market_location_alias();

insert into public.market_locations (id, name, tagline, description, image, aliases) values
  ('fergusons-downtown', 'Fergusons Downtown', 'we take over the street.', 'Our biggest themed markets with 70+ small businesses and full-on experiences.', '/assets/site/fergusons-downtown-web.webp', array['Ferguson''s Downtown']::text[]),
  ('cowabunga-canyon', 'Cowabunga Canyon', 'where the whole family comes to play', 'Family friendly themed markets filled with shopping, food, activities, and fun for all ages.', '/assets/site/cowabunga-canyon-web.webp', array[]::text[]),
  ('container-park', 'Container Park', 'cultura meets community', 'Culturally inspired markets celebrating our Latino community.', '/assets/site/container-park-web.webp', array['Downtown Container Park']::text[]);
