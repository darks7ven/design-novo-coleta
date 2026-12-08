
# Coleta+ | Sistema Informativo de Coleta de Lixo

## Sobre o projeto

O Coleta+ é uma aplicação web desenvolvida para facilitar o acesso da população às informações sobre o serviço de coleta de lixo no município de Esteio – RS.

A plataforma permite consultar horários de coleta, acompanhar avisos, registrar ocorrências e acessar orientações sobre o descarte correto de resíduos.

Além disso, o sistema possui um painel administrativo integrado a um banco de dados, permitindo o gerenciamento das informações disponibilizadas à população.

## Problema identificado

A falta de informações sobre os horários da coleta de lixo e a ausência de avisos sobre possíveis alterações no serviço dificultam a organização dos moradores e podem ocasionar o acúmulo de resíduos nas ruas.

Também foi identificada a necessidade de um canal de comunicação que permita aos moradores registrar problemas relacionados à coleta de lixo.

## Objetivo do projeto

Desenvolver uma aplicação web que facilite a comunicação entre o serviço de coleta de lixo e a população, disponibilizando informações claras, organizadas e acessíveis.

O projeto busca contribuir para:

- Melhor organização dos moradores.
- Redução do acúmulo de resíduos nas ruas.
- Facilidade no acesso às informações.
- Melhoria da comunicação com a população.
- Incentivo à sustentabilidade e à responsabilidade ambiental.
- Digitalização do gerenciamento das informações.

## Proposta do MVP

O MVP (Produto Mínimo Viável) consiste em uma aplicação web funcional, com recursos essenciais para informar e orientar os moradores, além de permitir o gerenciamento administrativo das informações.

A aplicação é dividida em duas áreas: pública e administrativa.

## Área pública

A área pública pode ser acessada pelos moradores sem a necessidade de realizar login.

### Funcionalidades

- Página inicial informativa.
- Consulta dos dias e horários da coleta de lixo.
- Pesquisa e filtragem de horários por bairro.
- Visualização de avisos sobre alterações na coleta.
- Registro de ocorrências relacionadas ao serviço.
- Informações sobre ecopontos.
- Orientações sobre o descarte correto de resíduos.
- Navegação entre as páginas da aplicação.

## Painel administrativo

O sistema possui uma área administrativa protegida por autenticação, destinada aos responsáveis pelo gerenciamento das informações.

### Funcionalidades administrativas

#### Gerenciamento de ocorrências

- Visualização das ocorrências registradas pelos moradores.
- Consulta das informações de cada ocorrência.
- Atualização do status das ocorrências.
- Acompanhamento das solicitações recebidas.

Os status disponíveis são:

- Pendente.
- Em andamento.
- Resolvido.

#### Gerenciamento de avisos

- Cadastro de novos avisos.
- Edição de avisos existentes.
- Exclusão de avisos.
- Disponibilização dos avisos na área pública.

#### Gerenciamento de horários

- Cadastro de novos horários de coleta.
- Edição dos horários existentes.
- Exclusão de horários.
- Organização dos horários por bairro e dia da semana.
- Atualização das informações exibidas na área pública.

## Tecnologias utilizadas

| Tecnologia - Finalidade |

 HTML5 - Estruturação da interface 
CSS3 - Estilização e identidade visual 
JavaScript - Lógica e funcionalidades 
React.js - Desenvolvimento da interface 
Vite - Ambiente de desenvolvimento e geração do build 
Supabase - Banco de dados, autenticação e integração de dados 
PostgreSQL - Armazenamento das informações 
Git - Versionamento de código 
GitHub - Armazenamento e colaboração no código 
Figma - Prototipação e planejamento visual 
Vercel - Plataforma escolhida para hospedagem da aplicação 

## Banco de dados

O projeto utiliza o Supabase, uma plataforma baseada em PostgreSQL, para armazenar e gerenciar as informações da aplicação.

### Estrutura do banco de dados

| Tabela - Finalidade |
administradores - Controle de acesso administrativo 
ocorrencias - Armazenamento das ocorrências registradas 
avisos - Armazenamento dos avisos publicados 
horarios - Armazenamento dos horários de coleta 

As informações são integradas à aplicação, permitindo que as alterações realizadas no painel administrativo sejam disponibilizadas na área pública sem a necessidade de modificar o código-fonte.

## Segurança

Foram implementados mecanismos de segurança para proteger os dados e restringir o acesso às funcionalidades administrativas.

### Recursos implementados

- Autenticação de administradores pelo Supabase Auth.
- Controle de acesso baseado nas permissões dos usuários.
- Proteção do painel administrativo.
- Row Level Security (RLS) nas tabelas do banco de dados.
- Políticas de leitura, inserção, atualização e exclusão.
- Validação dos campos no registro de ocorrências.
- Definição automática do status inicial das ocorrências como Pendente.
- Utilização de variáveis de ambiente.
- Configuração do arquivo .gitignore.
- Utilização da chave pública do Supabase na aplicação.

Os moradores podem consultar horários, visualizar avisos e registrar ocorrências, enquanto o gerenciamento das informações é restrito aos administradores autorizados.

## Identidade visual

A identidade visual do Coleta+ foi desenvolvida com foco na sustentabilidade, na organização e na facilidade de utilização.

### Características visuais

- Paleta de cores inspirada na natureza.
- Predominância de tons verdes.
- Interface limpa e organizada.
- Padronização dos componentes.
- Hierarquia visual das informações.
- Navegação intuitiva.
- Utilização de cards, botões e formulários.

A proposta visual busca transmitir responsabilidade ambiental, confiança e praticidade.


## Acesso à aplicação

O Coleta+ está hospedado na Vercel, permitindo o acesso à aplicação diretamente pelo navegador, sem a necessidade de instalar dependências ou configurar um ambiente de desenvolvimento.

### Área pública

[Acessar o Coleta+](URL_DO_SEU_SITE)

A área pública permite consultar horários de coleta, visualizar avisos, registrar ocorrências e acessar orientações sobre o descarte correto de resíduos.

### Painel administrativo

[Acessar o painel administrativo](URL_DO_SEU_SITE/#admin)

O painel administrativo possui acesso restrito aos usuários autorizados, mediante autenticação pelo Supabase.

## Hospedagem e publicação

A aplicação utiliza a Vercel como plataforma de hospedagem, integrada ao repositório do GitHub.

O banco de dados e o sistema de autenticação são gerenciados pelo Supabase.

As atualizações realizadas no código e enviadas à branch de produção do GitHub são publicadas automaticamente pela Vercel.

## Como executar o projeto localmente

### Pré-requisitos

- Node.js.
- npm.
- Git.
- Projeto configurado no Supabase.

### 1. Clone o repositório

```bash
git clone URL_DO_REPOSITORIO
```

### 2. Acesse a pasta do projeto

```bash
cd NOME_DO_PROJETO
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto e adicione as seguintes variáveis:

```env
VITE_SUPABASE_URL=SUA_URL_DO_SUPABASE
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICA
```

Utilize as informações fornecidas pelo painel do Supabase.

Não utilize chaves privadas ou administrativas na aplicação frontend.

### 5. Execute a aplicação

```bash
npm run dev
```

### 6. Acesse o sistema

Área pública:

```text
http://localhost:5173
```

Painel administrativo:

```text
http://localhost:5173/#admin
```

O acesso administrativo exige uma conta autorizada no Supabase.

## Build do projeto

Para gerar a versão de produção da aplicação, execute:

```bash
npm run build
```

Para visualizar a versão de produção localmente, execute:

```bash
npm run preview
```

## Publicação

A plataforma escolhida para a publicação do Coleta+ é a Vercel, integrada ao repositório do GitHub.

A hospedagem permitirá o acesso à área pública e ao painel administrativo em uma única aplicação.

- Área pública: link disponível após a publicação.
- Painel administrativo: endereço da aplicação seguido de `/#admin`.

## Status do projeto

### Etapas concluídas

- [x] Identificação do problema.
- [x] Definição dos objetivos.
- [x] Planejamento do MVP.
- [x] Prototipação das interfaces.
- [x] Desenvolvimento da identidade visual.
- [x] Configuração do React e Vite.
- [x] Desenvolvimento das páginas públicas.
- [x] Criação do banco de dados.
- [x] Integração com o Supabase.
- [x] Implementação do registro de ocorrências.
- [x] Implementação da consulta de horários.
- [x] Implementação da página de avisos.
- [x] Implementação da autenticação administrativa.
- [x] Desenvolvimento do painel administrativo.
- [x] Gerenciamento de ocorrências.
- [x] Gerenciamento de avisos.
- [x] Gerenciamento de horários.
- [x] Configuração das políticas de segurança.
- [x] Configuração das variáveis de ambiente.
- [x] Testes das funcionalidades.
- [x] Documentação do projeto.

### Etapas finais

- [ ] Testes finais de segurança.
- [ ] Verificação da responsividade.
- [ ] Validação do build de produção.
- [ ] Atualização final do repositório.
- [ ] Publicação na Vercel.
- [ ] Testes da aplicação publicada.

## Possíveis melhorias futuras

- Notificações sobre alterações na coleta.
- Mapa interativo dos bairros atendidos.
- Acompanhamento de ocorrências pelos moradores.
- Relatórios e indicadores administrativos.
- Integração com informações oficiais do município.
- Ampliação dos recursos de acessibilidade.
- Melhorias contínuas de segurança e desempenho.

## Integrantes da equipe

- João Pedro Latorre Silveira
- Luana Caroline Moreira Vargas
- Isabeli Pinter

## Objetivo acadêmico

Este projeto faz parte de uma atividade acadêmica e tem como objetivo aplicar conhecimentos relacionados a:

- Desenvolvimento web.
- Desenvolvimento de aplicações com React.js.
- Prototipação e design de interfaces.
- Experiência do usuário (UX/UI).
- Banco de dados.
- Integração entre frontend e backend.
- Autenticação e segurança.
- Organização e gerenciamento de projetos.
- Trabalho em equipe.
- Versionamento de código com Git e GitHub.
- Publicação de aplicações web.

## Impacto social e ambiental

O Coleta+ busca utilizar a tecnologia como ferramenta para melhorar a comunicação com a população, incentivar práticas sustentáveis e contribuir para uma cidade mais limpa e organizada.

Tecnologia, sustentabilidade e responsabilidade ambiental.

Desenvolvido como projeto acadêmico.

</div>
 utilizando Git e GitHub.
