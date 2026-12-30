# Backlog do sistema interno

> Cole abaixo o backlog de referência da empresa. Este arquivo será a fonte inicial
> para transformar as necessidades em requisitos, telas, fluxos e tarefas técnicas.

## Contexto do negócio

- **Nome do sistema:**
- **Objetivo principal:**
- **Áreas envolvidas:**
- **Usuários e perfis de acesso:**
- **Integrações existentes:**
- **Restrições ou regras importantes:**

## Backlog

BACKLOG — Sistema de Controle de Ocorrências de TI
Versão: 2.0
Status do projeto: Planejamento
Tecnologia prevista: Next.js, React, TypeScript
Documento: Backlog principal de desenvolvimento

1. VISÃO GERAL DO PROJETO
Desenvolver uma aplicação web interna para registro, acompanhamento, resolução e análise de ocorrências da empresa.
O sistema terá duas interfaces:
Gestor: controle administrativo, visualização de todas as ocorrências, atribuição de responsáveis, gerenciamento de colaboradores, equipamentos e relatórios.
Colaborador: abertura de ocorrências, acompanhamento das próprias solicitações e colaboração na resolução de ocorrências abertas relacionadas a equipamentos.
A interface e as permissões serão definidas automaticamente conforme o tipo de conta autenticada.
1.1. Regras fundamentais
O acesso será realizado por convite do gestor.
Existirão dois tipos de conta: Gestor e Colaborador.
O gestor poderá alterar o tipo de conta de qualquer colaborador.
O gestor terá uma página exclusiva de gerenciamento de colaboradores.
O sistema identificará automaticamente a conta autenticada.
Todas as ações serão vinculadas ao identificador único do usuário logado.
O nome do usuário será obtido automaticamente a partir de seu cadastro.
O colaborador poderá registrar ocorrências relacionadas a pessoas ou equipamentos.
Ocorrências relacionadas a pessoas serão visíveis somente aos gestores, além do acesso restrito do próprio criador quando permitido pela regra de negócio a ser definida.
Ocorrências relacionadas a equipamentos poderão ser visualizadas pelos colaboradores.
Qualquer colaborador poderá assumir uma ocorrência aberta de equipamento ainda não atribuída.
O gestor poderá atribuir ocorrências diretamente a qualquer colaborador.
Inicialmente, o sistema atenderá somente ao setor operacional.
O cadastro de equipamentos será centralizado e gerenciado pelo gestor.
O gestor terá acesso a dashboards e relatórios exportáveis em Excel e PDF.
As permissões serão verificadas no frontend e no backend.
A alteração do tipo de conta deverá refletir nas permissões do usuário.
1.2. Estrutura das ocorrências
Cada ocorrência deverá possuir:
ID único.
Título.
Categoria: Pessoas ou Equipamentos.
Descrição.
Equipamento relacionado (quando aplicável).
Setor: inicialmente Operacional.
Criado por (ID do usuário autenticado).
Responsável pela resolução (ID do usuário).
Data de criação.
Data de atualização.
Data de resolução.
Prioridade.
Status.
Imagens anexadas.
Histórico de atividades.
Status
Aberto.
Em atendimento.
Resolvido.
Cancelado.
Prioridades
Baixa.
Média.
Alta.
Crítica.
1.3. Estrutura das contas
Cada usuário deverá possuir:
ID único.
Nome completo.
E-mail.
Senha armazenada de maneira segura.
Tipo de conta: Gestor ou Colaborador.
Status: Ativo ou Inativo.
Data de criação.
Data do último acesso.
O tipo de conta e o status deverão ser gerenciados pelo gestor.

2. REGRAS DE EXECUÇÃO DO BACKLOG
Estas instruções deverão ser seguidas durante todo o desenvolvimento.
Executar as fases rigorosamente na ordem apresentada.
Executar uma tarefa por vez.
Concluir todas as subtarefas de implementação antes de iniciar os testes correspondentes.
Executar os testes antes de considerar a tarefa concluída.
Não marcar tarefas como concluídas se houver testes falhando.
Não ignorar erros para avançar para a próxima tarefa.
Atualizar os status neste documento conforme o andamento.
Não alterar funcionalidades ou regras de negócio sem autorização.
Não implementar funcionalidades futuras antecipadamente.
Preservar funcionalidades já implementadas ao realizar novas alterações.
Se uma tarefa depender de outra ainda não concluída, respeitar a dependência.
Registrar decisões técnicas importantes em documentação separada.
Em caso de dúvida sobre uma regra de negócio, solicitar esclarecimento antes de tomar decisões que alterem o comportamento do sistema.
Status das tarefas
TO DO: não iniciada.
IN PROGRESS: em desenvolvimento.
TESTING: implementação concluída, em validação.
BLOCKED: depende de outra tarefa ou decisão.
DONE: implementada e testada.
Regra de conclusão
Uma tarefa somente poderá receber o status DONE quando:
Todas as subtarefas estiverem concluídas.
Os testes funcionais estiverem aprovados.
Não existirem erros críticos relacionados à implementação.
Os critérios de aceitação tiverem sido atendidos.

FASE 01 — CONFIGURAÇÃO E INFRAESTRUTURA
Objetivo: preparar a estrutura técnica do projeto.
TASK-001 — Criar e configurar o projeto
Prioridade: Alta
Status: TO DO
Implementação
Criar projeto Next.js.
Configurar TypeScript.
Configurar Tailwind CSS.
Configurar estrutura inicial de pastas.
Configurar ESLint e formatação.
Configurar variáveis de ambiente.
Preparar configuração para desenvolvimento e produção.
Testes
Verificar inicialização local.
Verificar compilação.
Verificar funcionamento do TypeScript.
Verificar funcionamento do ESLint.
Verificar carregamento das variáveis de ambiente.
Critério de aceitação: projeto executando corretamente, sem erros de configuração.
TASK-002 — Configurar banco de dados
Prioridade: Alta
Status: IN PROGRESS
Implementação
Definir tecnologia de banco de dados.
Configurar conexão.
Configurar ORM ou camada de acesso a dados.
Criar estrutura inicial de migrations.
Preparar ambiente de desenvolvimento.
Definir estratégia de backup.
Testes
Testar conexão.
Testar criação de tabelas.
Testar leitura e gravação.
Testar migrations.
Verificar tratamento de erros de conexão.
Critério de aceitação: aplicação conectada ao banco e capaz de persistir informações.
TASK-003 — Criar sistema de layout e navegação
Prioridade: Alta
Status: IN PROGRESS
Implementação
Criar layout principal.
Criar sidebar.
Criar cabeçalho.
Criar área de conteúdo.
Criar componentes de navegação.
Criar sistema de notificações visuais.
Criar componentes reutilizáveis de botões, campos e tabelas.
Preparar layout responsivo.
Preparar navegação dinâmica conforme o tipo de conta.
Testes
Testar navegação.
Testar comportamento responsivo.
Testar componentes.
Testar carregamento das páginas.
Testar menus conforme o perfil.
Critério de aceitação: estrutura visual e navegação funcionando, com possibilidade de apresentar menus diferentes para cada tipo de conta.

FASE 02 — AUTENTICAÇÃO E CONTROLE DE ACESSO
Objetivo: permitir acesso seguro aos gestores e colaboradores.
TASK-004 — Implementar autenticação
Prioridade: Alta
Status: TO DO
Implementação
Criar página de login.
Criar formulário de e-mail e senha.
Implementar autenticação.
Implementar gerenciamento de sessão.
Implementar logout.
Implementar proteção de rotas.
Implementar recuperação de senha.
Criar tratamento de erros de autenticação.
Implementar identificação da conta autenticada.
Disponibilizar dados básicos do usuário autenticado para as funcionalidades do sistema.
Testes
Testar login válido.
Testar senha incorreta.
Testar e-mail inexistente.
Testar logout.
Testar persistência da sessão.
Testar acesso sem autenticação.
Testar recuperação de senha.
Testar identificação correta do usuário logado.
Critério de aceitação: somente usuários autenticados conseguem acessar as áreas protegidas e o sistema consegue identificar corretamente a conta ativa.
TASK-005 — Implementar perfis e permissões
Prioridade: Alta
Status: TO DO
Implementação
Criar perfil Gestor.
Criar perfil Colaborador.
Implementar controle de permissões.
Proteger páginas administrativas.
Proteger operações administrativas no backend.
Implementar verificação dinâmica do tipo de conta.
Direcionar o usuário para a interface correspondente ao seu perfil.
Implementar atualização das permissões após alteração do tipo de conta.
Implementar invalidação ou atualização da sessão quando as permissões forem alteradas.
Implementar restrições de visualização de ocorrências relacionadas a pessoas.
Garantir que as permissões também sejam aplicadas às consultas e APIs.
Impedir que usuários inativos continuem acessando o sistema.
Testes
Testar acesso de gestor.
Testar acesso de colaborador.
Testar direcionamento automático.
Testar tentativa de acesso administrativo por colaborador.
Testar alteração de perfil durante uma sessão ativa.
Testar atualização das permissões.
Testar tentativa de consulta de ocorrência relacionada a pessoas por colaborador.
Testar acesso direto a rotas protegidas.
Testar acesso de conta inativa.
Critério de aceitação: cada perfil acessa exclusivamente as funcionalidades e informações permitidas, inclusive após alterações de perfil.
TASK-006 — Implementar sistema de convites
Prioridade: Alta
Status: TO DO
Implementação
Criar página de gerenciamento de convites.
Permitir que o gestor convide colaboradores.
Criar convite por e-mail.
Gerar token de convite único.
Definir validade do convite.
Criar página de aceitação do convite.
Criar cadastro de senha.
Vincular o novo usuário ao perfil Colaborador.
Registrar data de aceitação.
Impedir utilização duplicada do convite.
Testes
Testar envio de convite.
Testar aceitação de convite válido.
Testar convite expirado.
Testar convite já utilizado.
Testar token inválido.
Testar convite duplicado.
Testar criação de usuário após aceitação.
Critério de aceitação: somente pessoas convidadas conseguem criar suas contas.

FASE 03 — GERENCIAMENTO DE COLABORADORES
Objetivo: permitir ao gestor visualizar e administrar as contas dos usuários.
TASK-007 — Criar página de colaboradores
Prioridade: Alta
Status: IN PROGRESS
Implementação
Criar item Colaboradores na navegação exclusiva do gestor.
Criar página de listagem.
Exibir nome.
Exibir e-mail.
Exibir tipo de conta.
Exibir status da conta.
Exibir data de cadastro.
Criar filtro por nome.
Criar filtro por e-mail.
Criar filtro por tipo de conta.
Criar filtro por status.
Criar pesquisa.
Criar paginação.
Criar acesso à visualização individual do colaborador.
Testes
Testar listagem.
Testar filtros.
Testar pesquisa.
Testar paginação.
Testar visualização sem colaboradores cadastrados.
Testar acesso por perfil.
Verificar se a página não aparece na navegação do colaborador.
Critério de aceitação: gestor consegue consultar todas as contas cadastradas e acessar a administração individual dos usuários.
TASK-008 — Criar gerenciamento de colaboradores
Prioridade: Alta
Status: IN PROGRESS
Implementação
Criar visualização individual do colaborador.
Permitir edição de informações pessoais.
Permitir alteração do tipo de conta.
Permitir alteração de Colaborador para Gestor.
Permitir alteração de Gestor para Colaborador.
Permitir desativação de conta.
Permitir reativação de conta.
Exibir histórico de ocorrências criadas.
Exibir histórico de ocorrências resolvidas.
Exibir histórico de atividades.
Registrar alterações de tipo de conta.
Registrar responsável pela alteração.
Registrar data e horário da alteração.
Impedir que a empresa fique sem nenhum gestor ativo.
Impedir alterações de permissões por usuários sem autorização.
Testes
Testar edição.
Testar alteração de Colaborador para Gestor.
Testar alteração de Gestor para Colaborador.
Testar atualização das permissões após alteração.
Testar desativação.
Testar reativação.
Testar preservação do histórico.
Testar proteção contra remoção do último gestor ativo.
Testar tentativa de alteração por colaborador.
Testar registro da auditoria.
Critério de aceitação: gestor consegue administrar contas, alterar tipos de acesso e ativar ou desativar usuários, preservando o histórico e garantindo que sempre exista pelo menos um gestor ativo.

FASE 04 — CADASTRO E GERENCIAMENTO DE EQUIPAMENTOS
Objetivo: criar uma base centralizada de equipamentos para vinculação às ocorrências.
TASK-009 — Criar cadastro de equipamentos
Prioridade: Alta
Status: TO DO
Implementação
Criar página de cadastro.
Criar campo de patrimônio.
Criar campo de nome.
Criar campo de modelo.
Criar campo de setor.
Criar validações.
Impedir duplicidade de patrimônio.
Registrar data de cadastro.
Registrar usuário responsável pelo cadastro automaticamente.
Testes
Testar cadastro válido.
Testar campos obrigatórios.
Testar patrimônio duplicado.
Testar validação dos campos.
Testar identificação do usuário responsável.
Testar persistência.
Critério de aceitação: gestor consegue cadastrar equipamentos com identificadores únicos.
TASK-010 — Criar página de equipamentos
Prioridade: Alta
Status: TO DO
Implementação
Criar listagem de equipamentos.
Exibir patrimônio.
Exibir nome.
Exibir modelo.
Exibir setor.
Criar pesquisa por patrimônio.
Criar pesquisa por nome.
Criar filtro por setor.
Criar paginação.
Testes
Testar listagem.
Testar pesquisa.
Testar filtros.
Testar paginação.
Critério de aceitação: gestor consegue localizar equipamentos cadastrados.
TASK-011 — Implementar gerenciamento de equipamentos
Prioridade: Média
Status: TO DO
Implementação
Permitir edição.
Permitir inativação.
Permitir reativação.
Criar visualização individual.
Exibir histórico de ocorrências vinculadas.
Exibir quantidade de ocorrências por equipamento.
Testes
Testar edição.
Testar inativação.
Testar reativação.
Testar histórico.
Testar preservação das ocorrências antigas.
Critério de aceitação: gestor consegue administrar equipamentos e consultar seus históricos.

FASE 05 — CRIAÇÃO DE OCORRÊNCIAS
Objetivo: implementar o principal recurso do sistema.
TASK-012 — Criar página de abertura de ocorrência
Prioridade: Alta
Status: TO DO
Implementação
Criar página de nova ocorrência.
Criar campo de título.
Criar seleção de categoria.
Criar campo de descrição.
Criar seleção de equipamento quando a categoria for Equipamentos.
Criar campo de setor.
Preencher setor inicial como Operacional.
Criar campo de anexos.
Permitir múltiplas imagens.
Criar validações.
Identificar automaticamente o criador pelo usuário autenticado.
Armazenar o ID único do criador.
Obter o nome do criador pelo relacionamento com a conta.
Impedir que o frontend escolha livremente o criador da ocorrência.
Registrar data e horário automaticamente.
Definir status inicial como Aberto.
Definir prioridade inicial conforme regra estabelecida.
Testes
Testar abertura de ocorrência de equipamento.
Testar abertura de ocorrência relacionada a pessoas.
Testar campos obrigatórios.
Testar descrição vazia.
Testar anexos.
Testar múltiplas imagens.
Testar vinculação de equipamento.
Testar preenchimento automático do criador.
Testar se o criador registrado corresponde ao usuário autenticado.
Testar tentativa de falsificar o ID do criador.
Testar criação do registro no banco.
Critério de aceitação: colaborador consegue registrar uma ocorrência e o sistema identifica automaticamente a conta responsável pelo registro.
TASK-013 — Implementar armazenamento de imagens
Prioridade: Alta
Status: TO DO
Implementação
Definir serviço de armazenamento.
Implementar upload.
Implementar associação dos arquivos às ocorrências.
Implementar visualização das imagens.
Implementar remoção de anexos conforme permissões.
Definir limite de tamanho.
Definir formatos permitidos.
Validar arquivos no servidor.
Testes
Testar upload de imagem válida.
Testar formato não permitido.
Testar arquivo acima do limite.
Testar múltiplos arquivos.
Testar visualização.
Testar remoção.
Testar permissões de acesso aos arquivos.
Critério de aceitação: imagens são armazenadas e acessadas com segurança.
TASK-014 — Implementar regras de visibilidade das ocorrências
Prioridade: Alta
Status: TO DO
Implementação
Permitir que colaboradores visualizem suas próprias ocorrências, respeitando as regras de confidencialidade da categoria.
Permitir que gestores visualizem todas as ocorrências.
Permitir que colaboradores visualizem ocorrências abertas de equipamentos.
Ocultar ocorrências relacionadas a pessoas dos demais colaboradores.
Definir e aplicar a regra de acesso do próprio criador às ocorrências relacionadas a pessoas.
Impedir acesso direto por URL a ocorrências não autorizadas.
Garantir aplicação das permissões nas APIs e arquivos anexados.
Testes
Testar visualização pelo criador.
Testar visualização pelo gestor.
Testar visualização de ocorrência de equipamento por outro colaborador.
Testar tentativa de visualizar ocorrência relacionada a pessoas por outro colaborador.
Testar acesso direto por identificador.
Testar acesso aos anexos sem autorização.
Critério de aceitação: visibilidade das ocorrências respeita integralmente as permissões.

FASE 06 — INTERFACE DO COLABORADOR
Objetivo: disponibilizar uma área de trabalho para os colaboradores.
TASK-015 — Criar dashboard do colaborador
Prioridade: Alta
Status: TO DO
Implementação
Criar página inicial do colaborador.
Identificar automaticamente o usuário autenticado.
Exibir nome do usuário logado.
Exibir total de ocorrências criadas pelo colaborador.
Exibir ocorrências abertas.
Exibir ocorrências em atendimento.
Exibir ocorrências resolvidas.
Exibir ocorrências de equipamentos disponíveis para assumir.
Criar atalhos para funcionalidades principais.
Garantir que os indicadores considerem somente os dados autorizados para o usuário.
Testes
Testar identificação do usuário.
Testar exibição do nome.
Testar indicadores.
Testar atualização dos números.
Testar atalhos.
Testar visualização sem ocorrências.
Testar isolamento dos dados entre usuários.
Critério de aceitação: colaborador consegue visualizar um resumo das próprias atividades e das oportunidades de colaboração.
TASK-016 — Criar página de minhas ocorrências
Prioridade: Alta
Status: TO DO
Implementação
Criar listagem das ocorrências criadas pelo usuário autenticado.
Utilizar automaticamente o ID da conta logada para buscar os registros.
Exibir título.
Exibir categoria.
Exibir status.
Exibir prioridade.
Exibir data de criação.
Exibir responsável.
Criar filtro por status.
Criar filtro por categoria.
Criar pesquisa por título.
Criar filtro por data.
Criar paginação.
Criar ordenação por data.
Testes
Testar listagem.
Testar isolamento entre usuários.
Testar filtro por status.
Testar filtro por categoria.
Testar pesquisa por título.
Testar filtro por data.
Testar paginação.
Testar ordenação.
Testar tentativa de consultar ocorrências de outro usuário como se fossem próprias.
Critério de aceitação: colaborador consegue consultar e localizar suas próprias ocorrências sem acessar registros indevidos.
TASK-017 — Criar página de ocorrências disponíveis
Prioridade: Alta
Status: TO DO
Implementação
Criar listagem de ocorrências abertas de equipamentos.
Exibir título.
Exibir equipamento.
Exibir patrimônio.
Exibir setor.
Exibir descrição resumida.
Exibir data de abertura.
Exibir prioridade.
Criar pesquisa por título.
Criar filtro por setor.
Criar filtro por equipamento.
Criar filtro por prioridade.
Ocultar ocorrências já assumidas.
Ocultar ocorrências de pessoas.
Testes
Testar listagem.
Testar filtros.
Testar pesquisa.
Testar ocultação de ocorrências assumidas.
Testar ocultação de ocorrências relacionadas a pessoas.
Testar atualização após atribuição.
Critério de aceitação: colaboradores conseguem encontrar ocorrências de equipamentos disponíveis para resolução.
TASK-018 — Criar visualização detalhada da ocorrência
Prioridade: Alta
Status: TO DO
Implementação
Criar página de detalhes.
Exibir todas as informações permitidas.
Exibir imagens.
Exibir responsável.
Exibir status.
Exibir prioridade.
Exibir histórico.
Exibir comentários.
Criar botão de assumir ocorrência quando permitido.
Identificar automaticamente o usuário responsável pelas ações realizadas.
Testes
Testar exibição dos dados.
Testar exibição das imagens.
Testar histórico.
Testar permissões.
Testar botão de assumir.
Testar acesso a ocorrências de outros colaboradores.
Critério de aceitação: colaborador consegue consultar os detalhes das ocorrências às quais possui acesso.

FASE 07 — RESOLUÇÃO E COLABORAÇÃO
Objetivo: implementar o fluxo de atendimento das ocorrências.
TASK-019 — Implementar ação de assumir ocorrência
Prioridade: Alta
Status: TO DO
Implementação
Criar botão de assumir.
Permitir que qualquer colaborador assuma uma ocorrência aberta de equipamento.
Registrar automaticamente o ID do usuário autenticado como responsável.
Obter o nome do responsável pelo relacionamento com a conta.
Alterar status para Em atendimento.
Registrar data e horário da atribuição.
Registrar ação no histórico.
Impedir que dois colaboradores assumam simultaneamente a mesma ocorrência.
Impedir que uma ocorrência resolvida ou cancelada seja assumida.
Testes
Testar assumir ocorrência.
Testar identificação automática do responsável.
Testar atribuição simultânea por dois colaboradores.
Testar ocorrência já atribuída.
Testar ocorrência resolvida.
Testar ocorrência cancelada.
Testar atualização do histórico.
Critério de aceitação: uma ocorrência disponível pode ser assumida por apenas um colaborador.
TASK-020 — Implementar atribuição pelo gestor
Prioridade: Alta
Status: TO DO
Implementação
Criar opção de atribuição na interface administrativa.
Permitir seleção de colaborador.
Permitir atribuição direta.
Permitir alteração de responsável.
Registrar responsável anterior.
Registrar responsável novo.
Registrar automaticamente o gestor responsável pela alteração.
Registrar data e horário.
Registrar ação no histórico.
Testes
Testar atribuição.
Testar alteração de responsável.
Testar atribuição de ocorrência já assumida.
Testar histórico de alterações.
Testar permissões.
Testar identificação automática do gestor.
Critério de aceitação: gestor consegue atribuir e redistribuir ocorrências com rastreabilidade.
TASK-021 — Implementar conclusão de ocorrência
Prioridade: Alta
Status: TO DO
Implementação
Criar botão de resolver.
Criar campo de descrição da solução.
Registrar automaticamente o usuário responsável pela conclusão.
Registrar data de resolução.
Alterar status para Resolvido.
Registrar ação no histórico.
Definir regras para conclusão pelo colaborador responsável e pelo gestor.
Testes
Testar conclusão.
Testar ausência de descrição da solução.
Testar data de resolução.
Testar histórico.
Testar permissões.
Testar tentativa de concluir ocorrência não atribuída.
Testar identificação do responsável pela conclusão.
Critério de aceitação: ocorrências são concluídas com registro da solução e rastreabilidade.
TASK-022 — Implementar comentários e histórico
Prioridade: Média
Status: TO DO
Implementação
Criar sistema de comentários.
Permitir adicionar comentários.
Registrar automaticamente o ID do autor.
Obter o nome do autor pelo cadastro.
Registrar data e horário.
Criar linha do tempo.
Registrar alterações de status.
Registrar atribuições.
Registrar alterações administrativas.
Restringir visualização conforme a categoria da ocorrência.
Testes
Testar criação de comentários.
Testar identificação automática do autor.
Testar histórico cronológico.
Testar permissões.
Testar integridade do histórico.
Critério de aceitação: todas as atividades importantes ficam registradas e podem ser consultadas.
TASK-023 — Implementar cancelamento de ocorrência
Prioridade: Média
Status: TO DO
Implementação
Criar opção de cancelamento.
Solicitar motivo.
Definir quem pode cancelar.
Registrar automaticamente o autor.
Registrar data.
Atualizar status.
Registrar no histórico.
Testes
Testar cancelamento.
Testar motivo obrigatório.
Testar permissões.
Testar histórico.
Testar tentativa de cancelar ocorrência já encerrada.
Critério de aceitação: ocorrências podem ser canceladas de maneira rastreável.

FASE 08 — INTERFACE DO GESTOR
Objetivo: fornecer controle centralizado de todas as ocorrências.
TASK-024 — Criar dashboard administrativo
Prioridade: Alta
Status: TO DO
Implementação
Criar página inicial administrativa.
Exibir nome do gestor autenticado.
Exibir total de ocorrências.
Exibir ocorrências abertas.
Exibir ocorrências em atendimento.
Exibir ocorrências resolvidas.
Exibir ocorrências canceladas.
Criar gráfico por categoria.
Criar gráfico por setor.
Criar gráfico de evolução temporal.
Criar indicador de tempo médio de resolução.
Criar ranking de equipamentos com mais ocorrências.
Criar filtros por período.
Testes
Testar identificação do gestor.
Testar indicadores.
Testar cálculos.
Testar gráficos.
Testar filtros.
Testar atualização dos dados.
Testar ausência de dados.
Critério de aceitação: gestor consegue visualizar o panorama geral das ocorrências.
TASK-025 — Criar página de todas as ocorrências
Prioridade: Alta
Status: TO DO
Implementação
Criar listagem administrativa.
Exibir todas as categorias.
Exibir criador.
Exibir responsável.
Exibir categoria.
Exibir status.
Exibir prioridade.
Exibir data.
Criar filtro por status.
Criar filtro por categoria.
Criar filtro por responsável.
Criar filtro por colaborador criador.
Criar filtro por setor.
Criar filtro por equipamento.
Criar filtro por período.
Criar pesquisa por título.
Criar paginação.
Criar ordenação.
Testes
Testar listagem.
Testar filtros individualmente.
Testar filtros combinados.
Testar pesquisa.
Testar paginação.
Testar ordenação.
Testar visualização das ocorrências de pessoas.
Testar identificação correta dos criadores e responsáveis.
Critério de aceitação: gestor consegue localizar qualquer ocorrência registrada.
TASK-026 — Criar gerenciamento administrativo das ocorrências
Prioridade: Alta
Status: TO DO
Implementação
Permitir visualizar detalhes.
Permitir alterar responsável.
Permitir alterar prioridade.
Permitir alterar status conforme regras.
Permitir cancelar ocorrência.
Permitir registrar comentários administrativos.
Exibir histórico completo.
Registrar automaticamente o gestor responsável por cada alteração.
Registrar todas as alterações.
Testes
Testar alterações.
Testar permissões.
Testar histórico.
Testar atualização de dados.
Testar identificação do gestor.
Testar integridade das informações.
Critério de aceitação: gestor consegue administrar ocorrências sem perder rastreabilidade.

FASE 09 — RELATÓRIOS E INDICADORES
Objetivo: transformar os registros em informações gerenciais.
TASK-027 — Criar relatórios de ocorrências
Prioridade: Média
Status: TO DO
Implementação
Criar página de relatórios.
Criar filtro por período.
Criar filtro por categoria.
Criar filtro por status.
Criar filtro por equipamento.
Criar filtro por colaborador.
Criar filtro por responsável.
Criar agrupamento por período.
Criar agrupamento por setor.
Criar agrupamento por categoria.
Testes
Testar filtros.
Testar agrupamentos.
Testar resultados.
Testar intervalos de datas.
Testar relatórios sem resultados.
Critério de aceitação: gestor consegue gerar consultas gerenciais personalizadas.
TASK-028 — Implementar exportação Excel
Prioridade: Média
Status: TO DO
Implementação
Criar botão de exportação.
Gerar arquivo Excel.
Exportar informações das ocorrências.
Respeitar filtros aplicados.
Incluir cabeçalhos.
Formatar datas.
Incluir informações de responsáveis.
Respeitar permissões de acesso.
Testes
Testar geração do arquivo.
Testar conteúdo.
Testar filtros.
Testar formatação.
Testar exportação sem resultados.
Critério de aceitação: gestor consegue exportar relatórios em Excel.
TASK-029 — Implementar exportação PDF
Prioridade: Média
Status: TO DO
Implementação
Criar botão de exportação.
Criar layout do relatório.
Incluir título e período.
Incluir indicadores.
Incluir tabelas.
Incluir gráficos quando aplicável.
Respeitar filtros.
Implementar paginação do documento.
Testes
Testar geração.
Testar conteúdo.
Testar formatação.
Testar paginação.
Testar relatórios extensos.
Critério de aceitação: gestor consegue exportar relatórios em PDF.

FASE 10 — NOTIFICAÇÕES
Objetivo: manter os usuários informados sobre as movimentações das ocorrências.
TASK-030 — Implementar notificações internas
Prioridade: Média
Status: TO DO
Implementação
Criar sistema de notificações.
Criar indicador de notificações não lidas.
Criar listagem de notificações.
Notificar criador quando sua ocorrência for assumida.
Notificar responsável quando receber atribuição.
Notificar criador quando a ocorrência for resolvida.
Notificar gestor sobre novas ocorrências.
Permitir marcar como lida.
Vincular notificações ao ID do usuário destinatário.
Testes
Testar criação.
Testar exibição.
Testar contagem de não lidas.
Testar marcação como lida.
Testar permissões.
Testar disparos conforme eventos.
Testar isolamento entre usuários.
Critério de aceitação: usuários recebem notificações internas sobre eventos relevantes.

FASE 11 — SEGURANÇA E AUDITORIA
Objetivo: garantir segurança, integridade e rastreabilidade.
TASK-031 — Implementar auditoria de atividades
Prioridade: Alta
Status: TO DO
Implementação
Registrar alterações importantes.
Registrar ID do usuário responsável.
Registrar data e horário.
Registrar valores anteriores e novos quando aplicável.
Registrar alterações de tipo de conta.
Registrar ativações e desativações.
Criar consulta administrativa do histórico.
Impedir alteração indevida dos registros de auditoria.
Testes
Testar registros.
Testar identificação do usuário.
Testar auditoria de alteração de perfil.
Testar auditoria de desativação.
Testar integridade.
Testar permissões.
Testar alterações simultâneas.
Critério de aceitação: ações relevantes podem ser rastreadas, incluindo mudanças de permissões e contas.
TASK-032 — Revisão geral de segurança
Prioridade: Alta
Status: TO DO
Implementação
Revisar permissões.
Revisar autenticação.
Revisar proteção de rotas.
Revisar validações no servidor.
Revisar uploads.
Revisar exposição de dados.
Revisar proteção contra operações não autorizadas.
Revisar segurança das sessões.
Revisar alterações de perfil.
Revisar acesso de contas inativas.
Revisar proteção contra elevação indevida de privilégios.
Testes
Testar acessos indevidos.
Testar operações sem autorização.
Testar exposição de dados.
Testar uploads maliciosos.
Testar sessões inválidas.
Testar permissões em APIs.
Testar tentativas de alteração de perfil sem autorização.
Critério de aceitação: não existem vulnerabilidades críticas conhecidas nos fluxos revisados.

FASE 12 — VALIDAÇÃO FINAL E PUBLICAÇÃO
Objetivo: preparar o sistema para utilização real.
TASK-033 — Testes integrados
Prioridade: Alta
Status: TO DO
Implementação
Revisar fluxos completos.
Criar testes de integração.
Criar testes dos principais fluxos de usuário.
Validar consistência do banco.
Validar comportamento com múltiplos usuários.
Validar responsividade.
Testes
Testar convite e cadastro.
Testar login.
Testar direcionamento por perfil.
Testar alteração de tipo de conta.
Testar identificação automática do usuário.
Testar criação de ocorrência.
Testar anexos.
Testar atribuição.
Testar resolução.
Testar dashboard.
Testar relatórios.
Testar permissões.
Testar notificações.
Testar gerenciamento de colaboradores.
Critério de aceitação: principais fluxos funcionam de ponta a ponta.
TASK-034 — Preparar ambiente de produção
Prioridade: Alta
Status: TO DO
Implementação
Definir hospedagem.
Configurar domínio.
Configurar banco de produção.
Configurar armazenamento de imagens.
Configurar variáveis de ambiente.
Configurar HTTPS.
Configurar backups.
Configurar monitoramento de erros.
Criar usuário gestor inicial.
Garantir existência de pelo menos um gestor ativo.
Testes
Testar publicação.
Testar acesso externo.
Testar autenticação.
Testar banco de produção.
Testar uploads.
Testar backups.
Testar recuperação de falhas.
Testar permissões em produção.
Critério de aceitação: sistema publicado e operacional em ambiente de produção.

3. FUNCIONALIDADES FUTURAS — NÃO INCLUIR NO MVP
As funcionalidades abaixo ficam registradas para futuras versões. Não devem ser implementadas sem autorização.
Expansão para outros setores da empresa.
Cadastro de departamentos e setores com hierarquia.
Integração com WhatsApp.
Integração com Microsoft Teams.
Notificações por e-mail.
SLA e prazos de atendimento.
Avaliação do atendimento pelo solicitante.
Reabertura de ocorrências resolvidas.
Cadastro de fornecedores.
Controle de manutenção preventiva.
Relatórios avançados de produtividade.
Integração com sistemas corporativos.
Aplicativo mobile.

4. CRITÉRIOS GERAIS DE QUALIDADE
Durante todo o desenvolvimento:
Interface intuitiva e responsiva.
Componentes reutilizáveis.
Código organizado e tipado.
Validações no frontend e backend.
Controle de acesso aplicado no servidor.
Identificação automática do usuário autenticado.
Não confiar em identificadores de usuário enviados livremente pelo frontend.
Histórico das operações importantes.
Tratamento adequado de erros.
Feedback visual para operações.
Persistência correta dos dados.
Testes automatizados para regras críticas.
Documentação das decisões técnicas.

5. CONTROLE DE PROGRESSO
Fase
Descrição
Status






01
Configuração e infraestrutura
TO DO
02
Autenticação e permissões
TO DO
03
Gerenciamento de colaboradores
TO DO
04
Equipamentos
TO DO
05
Criação de ocorrências
TO DO
06
Interface do colaborador
TO DO
07
Resolução e colaboração
TO DO
08
Interface do gestor
TO DO
09
Relatórios
TO DO
10
Notificações
TO DO
11
Segurança e auditoria
TO DO
12
Validação e publicação
TO DO


6. INSTRUÇÃO PRINCIPAL PARA A IA DE DESENVOLVIMENTO
Este backlog é o documento central de execução do projeto.
A IA deverá:
Ler o backlog antes de iniciar qualquer implementação.
Verificar qual é a próxima tarefa pendente.
Desenvolver somente a tarefa correspondente.
Implementar todas as subtarefas.
Executar os testes previstos.
Corrigir eventuais falhas.
Atualizar o status da tarefa.
Apresentar um resumo do que foi implementado e testado.
Aguardar autorização para iniciar a próxima tarefa.
É proibido avançar automaticamente para a próxima tarefa sem validação da anterior pelo responsável pelo projeto.
Alterações neste backlog deverão ser feitas de maneira documentada, preservando o histórico das decisões.
Objetivo final: entregar um sistema funcional de gestão de ocorrências de TI, com controle de acesso dinâmico, identificação automática dos usuários, colaboração entre funcionários, gestão administrativa e indicadores gerenciais.



## Decisões e dúvidas

- 2026-12-07: O primeiro fluxo de colaboradores usa criação direta pelo gestor (nome, e-mail, senha e perfil admin), com autenticação e senha delegadas ao provedor de Auth. Convites por e-mail permanecem na TASK-006 e não foram antecipados.
- 2026-12-30: Migrado o backend de **Appwrite** para **Supabase** (PostgreSQL, Auth via `@supabase/ssr`, Storage futuro e RLS). Schema inicial em `supabase/migrations/20261230000000_init_schema.sql` (incluindo a tabela `locations` e a coluna `location` em `occurrences`).
- 2026-12-30: Planejada a página **Controle de lotes** (`/batches`) e criada a tabela `public.event_batches` em `supabase/migrations/20261230010000_create_event_batches.sql` para controle de lotes de eventos futuros. Colunas: nome do evento (`event_name`), data (`event_date`), link dos lotes (`batches_link`), estúdio reutilizando `public.locations` (`location_id`) e anexo de arquivo Excel (`excel_file_path`, `excel_file_name`). Permissão definida: pode ser **visualizada e editada tanto por `admin` quanto por `user`**. A interface permanece como placeholder até a implementação da funcionalidade.


## Critérios gerais de aceite

- 
