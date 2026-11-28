-- Rode isso no Supabase: SQL Editor -> New query -> Run
create table if not exists produtos (
  id bigint generated always as identity primary key,
  nome text not null,
  preco numeric(10,2) not null,
  descricao text
);

-- (Opcional) dados de exemplo
insert into produtos (nome, preco, descricao) values
  ('Teclado', 120.00, 'Teclado mecânico ABNT2'),
  ('Mouse', 60.50, 'Mouse sem fio');
