# VaiCantá — código standalone

Piloto de lotação em Cantá, Roraima: **Cantá ↔ Boa Vista**, também Cantazinho e Taba Lascada como locais de saída e chegada. Carros de 4 ou 6 lugares, cada passageiro paga a própria passagem, o motorista define o valor na hora, o carro só sai quando lota. Sem Alto Alegre por enquanto.

## O que o app faz

- Motorista se cadastra sozinho: nome, WhatsApp, carro, placa, lugares 4 ou 6, chave Pix (telefone, CPF, e-mail ou aleatória), aceita dinheiro (espécie, marcado por padrão) e cartão.
- Passageiro pede corrida: nome, WhatsApp, endereço (rua, número e bairro, campo separado), localização, ponto de referência, origem/destino Cantá / Cantazinho / Taba Lascada / Boa Vista, ida e volta, sair agora ou reservar com antecedência.
- Lotação com contador de lugares e "Carro cheio, pode sair".
- Motorista aceita, define o valor na hora, pode definir/alterar depois. Enquanto não define, aparece "Valor a combinar com o motorista".
- Botão "Estou saindo" com previsão de 1, 2, 3, 4, 5, 10 ou 15 minutos e faixa "Motorista está saindo".
- Reserva antecipada nos dois sentidos: motorista anuncia dia, horário e vagas, passageiro reserva com nome, WhatsApp, endereço, localização, ponto de referência e se precisa de troco e para qual valor. Filtro "Só reservas" e selo RESERVA.
- Pagamento: chave Pix do motorista com botão Copiar, selos Pix / Dinheiro (espécie) / Cartão conforme o que ele aceita.
- Motorista marca cada passageiro como pago ou não pago, com resumo.
- Avaliação por estrelas de 1 a 5 nos dois sentidos, média e conceito em palavras (Excelente, Muito bom, Bom, Regular, Precisa melhorar), "Sem avaliações ainda" quando não tem.
- Cancelar viagem: motorista e passageiro, com confirmação, e "Cancelar minha vaga" para quem entrou na lotação.
- Capa com desenho simples de um carro verde numa estrada entre duas cidadezinhas, sem foto real e sem serra.

## Antes de tudo: o banco de dados

O projeto Supabase já existe, com o nome **vaicanta**. As 6 tabelas já foram criadas com o script `vaicanta-supabase-tabelas.sql` (motoristas, passageiros, saidas, pedidos, reservas, avaliacoes).

Depois rode também o arquivo `sql/02-campos-extras.sql` no SQL Editor do Supabase (New query > colar > Run). Ele só acrescenta os campos de valor, pago, troco em valor e previsão de saída que o piloto usa. Pode rodar de novo sem duplicar.

> Atenção, piloto: as políticas do script 01 liberam leitura e escrita para quem tem a chave anônima. Serve só para o teste com pessoas conhecidas. Antes de abrir ao público, troque por login de verdade (Supabase Auth).

## 1. Subir no GitHub (repositório vaicanta)

1. No GitHub, crie um repositório novo com o nome **vaicanta** (público ou privado, tanto faz no piloto).
2. No Bob 01 (ou no computador), dentro desta pasta, rode:
   ```bash
   git init
   git add .
   git commit -m "VaiCantá piloto - Cantá"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/vaicanta.git
   git push -u origin main
   ```
   Troque `SEU-USUARIO` pelo seu usuário do GitHub. Não suba o arquivo `.env` (ele já está no `.gitignore`).
3. Se preferir, dá para subir pela página do GitHub também: "Add file" > "Upload files" e arrastar os arquivos desta pasta (sem `node_modules` e sem `dist`).

## 2. Importar no Vercel

1. Abra o [Vercel](https://vercel.com), já logado.
2. Clique em **Add New > Project** (Criar novo > Projeto).
3. Escolha **Import Git Repository** e selecione o repositório **vaicanta** do GitHub. Se ele não aparecer, conecte sua conta do GitHub no Vercel.
4. Deixe o framework como **Vite** (o Vercel detecta sozinho). Build Command: `npm run build`. Output Directory: `dist`.
5. Clique em **Deploy**.

## 3. Onde colocar as variáveis de ambiente

No Vercel, no projeto, vá em **Settings > Environment Variables** e crie as duas:

| Nome | Valor — onde achar |
|---|---|
| `VITE_SUPABASE_URL` | Supabase > Project Settings > API > Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase > Project Settings > API > anon / publishable key |

Use só a chave **anônima (anon)**. Nunca coloque a chave secreta (`service_role`) no Vercel nem no código, e não mande nenhuma das duas no chat.

Depois de salvar as variáveis, faça um novo deploy no Vercel (Deployments > três pontinhos > Redeploy), para ele pegar as variáveis.

## 4. Como testar

Local, no Bob 01:
```bash
npm install
npm run dev
```
Abra o endereço que aparecer (geralmente http://localhost:5173).

Teste no ar, cada um no seu celular:
1. Cadastre um motorista de teste (aba Motoristas), com Pix e lugares 4 ou 6.
2. Peça uma corrida como passageiro (aba Pedir corrida), Cantá → Boa Vista, com endereço, localização e ponto de referência.
3. Como motorista, aceite, defina o valor e clique em "Estou saindo" (1 a 15 min).
4. Teste a reserva com antecedência, o troco, marcar como pago, cancelar a viagem e avaliar com estrelas nos dois sentidos.
5. Teste também uma saída anunciada e uma reserva nela, com Cantazinho ou Taba Lascada como saída.

## Arquivos principais

- `src/App.tsx` — toda a tela do app: capa, pedir corrida, motoristas, saídas/reservas, pedidos, Pix, troco, pago, "Estou saindo", estrelas e cancelar.
- `src/supabase.ts` — conexão com o Supabase, lendo `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
- `src/types.ts` — tipos das 6 tabelas, locais (Cantá, Cantazinho, Taba Lascada, Boa Vista), tempos de saída e conceito das estrelas.
- `sql/02-campos-extras.sql` — campos extras do piloto (valor, pago, troco, previsão de saída).
- `.env.example` — modelo das variáveis, sem valores reais.
- `package.json` — scripts `dev`, `build` e `preview`.

## O que ainda falta

- Criar o repositório **vaicanta** no GitHub e subir este código.
- Importar no Vercel e colocar as duas variáveis de ambiente.
- Testar no ar com 1 motorista e 2 passageiros, cada um no seu celular.
- Antes de abrir ao público: trocar o acesso liberado do piloto por login de verdade (Supabase Auth).
- Depois, com calma: outros municípios, cada um separado, e só então pensar em cobrança.
