-- Lista de Amigos: link a la ticketera que se muestra cuando la lista está cerrada o llena
alter table public.amigos_config add column if not exists link_ticketera text;
