// Gerador de contratos do CRM (substitui o sistema antigo, hospedado no Lovable).
// Roda no mesmo projeto do CRM no Vercel: /api/public/contracts/* e a página /contrato/<token>.
// Variáveis de ambiente no Vercel:
//   FB_DB_SECRET           (já existe, usada pelas outras funções)
//   GERADOR_SENHA_ADMIN    (a senha que você digita no CRM para criar e excluir contratos)
import crypto from 'node:crypto';

const FB_DB = process.env.FB_DB_URL || 'https://crm---2026-default-rtdb.firebaseio.com';
const FB_SECRET = process.env.FB_DB_SECRET || '';
const auth = FB_SECRET ? `?auth=${encodeURIComponent(FB_SECRET)}` : '';

// Cada modelo só cria contrato depois que o texto for conferido (campo `confirmado` em MODELOS).
// Enquanto for false, o gerador não cria contrato desse modelo, para nunca sair texto provisório.
export const VERSAO_TEXTO = 'v1';

export const CAMPOS_OBRIGATORIOS = ['clientName', 'eventDate', 'planName', 'totalAmount', 'contractDate'];
// Confraternização de empresa: no lugar da cliente pessoa física, pede a empresa e o representante legal.
const CAMPOS_EMPRESA = ['companyName', 'companyCnpj', 'companyAddress', 'repName', 'eventDate', 'planName', 'totalAmount', 'contractDate', 'saldoDate', 'paymentTerms'];
// Confraternização de empresa (padrão e versão negociada): pede a empresa e o representante legal
export const modeloEhEmpresa = modelo => ['confraternizacao', 'confraternizacao_negociada'].includes(modelo);
export const camposObrigatoriosDoModelo = modelo => (modeloEhEmpresa(modelo) ? CAMPOS_EMPRESA : CAMPOS_OBRIGATORIOS);
const LIMITES = {
  clientName: 120, clientCpf: 20, childName: 120, eventType: 60, eventDate: 10, startTime: 10, endTime: 10,
  venueName: 160, venueAddress: 300, planName: 160, deliverables: 2000, paymentMethod: 200, paymentTerms: 1000,
  contractDate: 10, teamPhotographer: 120,
  companyName: 160, companyCnpj: 20, companyAddress: 300, repName: 120, repRole: 120
};
const NUMEROS = ['coverageHours', 'toleranceMinutes', 'minPhotos', 'deliveryBusinessDays', 'totalAmount', 'depositPercent'];
const MODELOS_VALIDOS = ['padrao', 'equipe', 'casamento', 'confraternizacao', 'confraternizacao_negociada'];

// ── Textos dos contratos ──────────────────────────────────────────────────────
// As chaves {{...}} são preenchidas com os dados do evento na hora de criar o contrato.
// padrao: texto do contrato de festas (o mesmo do contrato assinado), com os dados do evento nos campos.
// equipe e casamento: ainda PROVISÓRIOS, por isso não criam contrato (confirmado: false).
export const MODELOS = {
  padrao: {
    titulo: 'Contrato de prestação de serviços fotográficos',
    confirmado: true,
    texto: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS FOTOGRÁFICOS

Pelo presente instrumento particular e na melhor forma do direito, de um lado, como:

CONTRATADO: ANDRÉ VITOR ARAÚJO (representante da André Vitor Fotografia), brasileiro, solteiro, fotógrafo/editor de imagens, pessoa física de direito privado inscrito sob nº CPF 413.804.828-60 e portador da cédula de identidade RG 39.736.761-2,

e, de outro lado, como:

CONTRATANTE: {{clienteNome}}, {{brasileiroGenero}}, {{inscritoGenero}} sob nº CPF {{clienteCpf}}.

Ajustam a celebração deste contrato de prestação de serviços, que se regerá pelas seguintes cláusulas e condições:

DO OBJETO DO CONTRATO:

Cláusula 1ª. É objeto do presente contrato a prestação de serviços de fotografia, edição de imagens, para os eventos abaixo descritos.

● Produção e edição de fotografias de um evento consistente de um {{tipoEventoMin}} a ser realizada no dia {{dataEventoPonto}}, na {{localEndereco}}, com início às {{horaInicioTexto}} e término no local às {{horaFimTexto}}, com tolerância de {{toleranciaTexto}}, para mais ou para menos além do período ora ajustado.

Parágrafo primeiro - Após assinatura deste contrato, caso seja vontade da CONTRATANTE alterar a data ou horário do evento, ficará a critério da agenda do CONTRATADO a realização do atendimento.

Parágrafo segundo: Não havendo disponibilidade para realização dos serviços contratados em nova data o CONTRATADO fica isento de qualquer responsabilidade pelo cancelamento.

Cláusula 2ª. O presente serviço compreenderá, obrigatoriamente:

Item I: A presença de no mínimo 01 (um) fotógrafo nos locais indicados, podendo o CONTRATADO se fazer substituir por profissionais de sua delegação, ficando ainda responsável pela eventual contratação de assistentes, desde que entenda necessários à fiel execução do serviço, respondendo exclusivamente o fotógrafo pela remuneração desses profissionais;

Item II: A permanência do(s) profissional(is) pelo período mínimo de {{horasCoberturaTexto}} de cobertura, para a cobertura fotográfica;

Item III:{{itemIIIEntregas}}

Parágrafo único: Caso por decisão da CONTRATANTE seja solicitada a continuidade do CONTRATADO no local de qualquer evento, se houver disponibilidade do contrato com relação ao tempo de permanência, será devido ao mesmo o valor de hora excedente, no equivalente a 01 (uma) hora/trabalho com base no valor deste contrato.

Cláusula 3ª. O serviço contratado inclui somente tratamento básico de edição e produção digital das fotos, sendo que todas as fotos são editadas e entregues com tratamento de cores, contraste e ajustes técnicos.

Parágrafo único - Para edição específica, como aplicação de mídia destinada a aprimoramento de imagens no que se refere a expressões faciais, sinais, aspectos corporais ou alteração de ambiente, será cobrado valor extra, no montante a ser tratado entre as partes, sempre por escrito, valendo como compromisso mensagens de e-mails, WhatsApps, e outros correlatos.

DA REMUNERAÇÃO:

Cláusula 4ª. O valor desse contrato é de {{valorTotal}} ({{valorExtenso}}).

Parágrafo primeiro: A CONTRATANTE pagará ao CONTRATADO, na mesma data de assinatura do contrato, {{percentualReserva}} do valor total do contrato para a reserva da data.{{frasePrazoSaldo}}

Parágrafo segundo: Caso a contratação compreenda confecção de álbum do evento, o valor do mesmo será incluído e pago em conjunto com os serviços acima mencionados.

Parágrafo terceiro: Caso a contratação não compreenda a confecção do álbum do evento, o valor do produto será objeto de contratação adicional em apartado.

Parágrafo quarto: O material contratado somente será entregue a CONTRATANTE após a quitação total do valor deste contrato. Enquanto houver qualquer parcela em aberto, o CONTRATADO não está obrigado a realizar a entrega das fotos, álbuns ou quaisquer materiais contratados.

Parágrafo quinto: Caso a contratação inclua fotos instantâneas, o CONTRATADO imprimirá, durante o evento, 100 (cem) fotografias no formato 10x15cm, com impressora instantânea, e as entregará à CONTRATANTE no próprio local, observado o parágrafo quarto.

Cláusula 5ª. Tendo em vista que a confirmação de data e agendamento dos eventos a serem atendidos pelo CONTRATADO a favor da CONTRATANTE implicam em prejuízo quanto a contratação com demais clientes, a desistência ou cancelamento dos serviços deverá ser comunicada ao mesmo com antecedência mínima de 10 (dez) dias.

Parágrafo único: A não observância do prazo acima ajustado implicará no pagamento integral do valor do contrato, além multa pecuniária de 30% (trinta por cento), sem prejuízo de juros de mora de 1% (um por cento) ao mês e correção monetária.

DAS OBRIGAÇÕES DA CONTRATANTE:

Cláusula 6ª. A CONTRATANTE deverá fornecer ao CONTRATADO todas as informações necessárias à realização do serviço, além de conceder livre acesso a este e sua equipe ao local do evento, bem como assegurar a existência de pontos de energia para os equipamentos de fotografia, iluminação e espaço adequado para sua adequada instalação.

DAS OBRIGAÇÕES DO CONTRATADO:

Cláusula 7ª. O CONTRATADO deverá entregar a CONTRATANTE, no prazo de 05 (cinco) dias úteis a partir do evento, um link com as fotos realizadas.

Parágrafo Primeiro: Caso a contratante queira receber o material pelo Correio ou outro transporte, os custos das postagens deverão ser pagos pelo mesmo.

Parágrafo Segundo: Decorrido o prazo de 90 dias corridos, o CONTRATADO fica isento da obrigação de enviar à CONTRATANTE qualquer foto ou material.

Parágrafo Terceiro: O não comparecimento do CONTRATADO implicará no pagamento integral para a CONTRATANTE correspondente ao valor do contrato, além multa pecuniária de 30% (trinta por cento).

Cláusula 8ª. O CONTRATADO não garante a realização de fotos específicas, uma vez que se trata de evento social sobre o qual não possui ingerência na movimentação de pessoas no local.

FORO:

Cláusula 9. As partes elegem o foro da comarca de SÃO PAULO - SP para dirimir quaisquer controvérsias oriundas deste contrato, ficando excluído qualquer outro por mais privilegiado que seja.

E, por acharem em perfeito acordo, em tudo quanto neste instrumento particular foi lavrado, obrigam-se a cumprir o presente contrato, assinando-o em duas vias de igual teor, na presença de 02 (duas) testemunhas.

SÃO PAULO, {{dataContratoExtenso}}.`
  },
  confraternizacao: {
    titulo: 'Contrato de prestação de serviços fotográficos — Confraternização de empresa',
    confirmado: true,
    texto: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS FOTOGRÁFICOS — CONFRATERNIZAÇÃO DE EMPRESA

Pelo presente instrumento particular e na melhor forma do direito, de um lado, como:

CONTRATADO: ANDRÉ VITOR ARAÚJO (representante da André Vitor Fotografia), brasileiro, solteiro, fotógrafo e editor de imagens, pessoa física de direito privado inscrita sob nº CPF 413.804.828-60 e portador da cédula de identidade RG 39.736.761-2,

e, de outro lado, como:

CONTRATANTE: {{empresaRazaoSocial}}, pessoa jurídica de direito privado inscrita no CNPJ sob nº {{empresaCnpj}}, com sede na {{empresaEndereco}}, neste ato representada por {{representanteNome}}, {{representanteCargo}}.

Ajustam a celebração deste contrato de prestação de serviços fotográficos para a confraternização de fim de ano da CONTRATANTE, que se regerá pelas cláusulas e condições a seguir.

DO OBJETO DO CONTRATO:

Cláusula 1ª. É objeto do presente contrato a prestação de serviços de fotografia e edição de imagens para a confraternização de fim de ano da CONTRATANTE, descrita na Cláusula 4ª.

Cláusula 2ª. O serviço compreenderá, obrigatoriamente:

Item I: a presença de no mínimo 01 (um) fotógrafo no local indicado, podendo o CONTRATADO se fazer substituir por profissionais de sua confiança e contratar assistentes, se entender necessário à fiel execução do serviço, respondendo exclusivamente pela remuneração desses profissionais;

Item II: a permanência do(s) profissional(is) pelo período mínimo de {{horasCoberturaTexto}} de cobertura fotográfica;

Item III: a disponibilização das fotos à CONTRATANTE, com a entrega de todas as fotos boas selecionadas e tratadas em alta resolução, em uma galeria online, em quantidade mínima de {{minFotos}} fotos.

Parágrafo único: se, por decisão da CONTRATANTE, for solicitada a permanência do CONTRATADO além do período contratado, e houver disponibilidade de agenda, será devido o valor de R$ 300,00 (trezentos reais) por hora excedente. Esse valor refere-se somente às horas de cobertura fotográfica e não altera a quantidade de fotos impressas contratada.

Cláusula 3ª. O serviço inclui somente o tratamento básico de edição e a produção digital das fotos, que são entregues com tratamento de cores, contraste e ajustes técnicos.

Parágrafo único: edições específicas, como retoques de expressões faciais, de sinais ou do corpo, ou alteração do ambiente, serão cobradas à parte, com valor acertado entre as partes por escrito, inclusive por e-mail ou mensagem de WhatsApp.

DOS DADOS DO EVENTO:

Cláusula 4ª. O evento, a confraternização de fim de ano da CONTRATANTE, será realizado no dia {{dataEventoPonto}}, na {{localNome}}, {{localEndereco}}, com início às {{horaInicioTexto}} e término às {{horaFimTexto}}, com tolerância de {{toleranciaTexto}}, para mais ou para menos, além do período ajustado.

Parágrafo primeiro: após a assinatura deste contrato, se a CONTRATANTE quiser alterar a data ou o horário do evento, a realização do atendimento dependerá da agenda do CONTRATADO.

Parágrafo segundo: não havendo disponibilidade para atender a nova data, o CONTRATADO fica isento de qualquer responsabilidade pelo cancelamento.

DA ENTREGA:

Cláusula 5ª. O CONTRATADO entregará à CONTRATANTE, no prazo de 05 (cinco) dias úteis a partir da data do evento, um link de galeria online com as fotos realizadas, selecionadas e tratadas.

Parágrafo primeiro: se a CONTRATANTE quiser receber o material em mídia física ou por outro meio de transporte, os custos de envio serão pagos por ela.

Parágrafo segundo: a entrega do material fica condicionada à quitação total do valor deste contrato. Enquanto houver parcela em aberto, o CONTRATADO não está obrigado a entregar as fotos ou quaisquer outros materiais contratados.

Parágrafo terceiro: decorridos 90 (noventa) dias corridos da entrega, o CONTRATADO fica isento da obrigação de enviar à CONTRATANTE qualquer foto ou material.

DA REMUNERAÇÃO:

Cláusula 6ª. O valor deste contrato é de {{valorTotal}} ({{valorExtenso}}).

Parágrafo primeiro: a CONTRATANTE pagará ao CONTRATADO, na data de assinatura deste contrato, 50% (cinquenta por cento) do valor total, equivalentes a {{valorReservaTexto}}, para a reserva da data. O saldo, de {{valorSaldoTexto}}, deverá ser pago até o dia {{dataSaldo}}.

Parágrafo segundo: os pagamentos serão feitos por {{formaPagamento}}, conforme as condições: {{condicoesPagamento}}.

Parágrafo terceiro: caso a contratação inclua álbum do evento, o valor dele será pago junto com os serviços acima. Caso não inclua, a contratação do álbum será feita em separado.

Parágrafo quarto: caso a contratação inclua fotos instantâneas, o CONTRATADO imprimirá, durante o evento, 100 (cem) fotografias no formato 10x15cm, com impressora instantânea, e as entregará à CONTRATANTE no próprio local, observado o parágrafo segundo da Cláusula 5ª.

Cláusula 7ª. A desistência ou o cancelamento dos serviços deverá ser comunicado ao CONTRATADO com antecedência mínima de 10 (dez) dias da data do evento. A confirmação da data reserva a agenda do CONTRATADO e impede a contratação de outros clientes para o mesmo dia.

Parágrafo único: a inobservância desse prazo implicará no pagamento integral do valor do contrato, além de multa de 30% (trinta por cento), sem prejuízo de juros de mora de 1% (um por cento) ao mês e correção monetária.

Cláusula 8ª. Em caso de força maior ou caso fortuito que impeça a realização do evento, como determinação de autoridade pública, as partes poderão acordar nova data, conforme a agenda do CONTRATADO. Não havendo nova data, as partes acertarão por escrito a destinação dos valores pagos.

DAS OBRIGAÇÕES DA CONTRATANTE:

Cláusula 9ª. A CONTRATANTE deverá fornecer ao CONTRATADO todas as informações necessárias à realização do serviço, incluindo a programação do evento e a lista de momentos ou pessoas prioritárias, como discursos, entrega de premiações e homenagens. Também deverá conceder livre acesso ao CONTRATADO e à sua equipe ao local do evento, assegurar pontos de energia para os equipamentos de fotografia e iluminação e reservar espaço adequado para a instalação.

DAS OBRIGAÇÕES DO CONTRATADO:

Cláusula 10ª. O CONTRATADO deverá estar presente no local e no horário contratados, entregar o material nos prazos da Cláusula 5ª e manter sigilo sobre as informações internas da empresa a que tiver acesso durante o evento.

Parágrafo único: o não comparecimento do CONTRATADO implicará no pagamento integral à CONTRATANTE do valor do contrato, além de multa de 30% (trinta por cento).

DO USO DE IMAGEM E DA LGPD:

Cláusula 11ª. A CONTRATANTE poderá usar as fotos do evento em sua comunicação interna e nos canais oficiais da empresa, como intranet, e-mails, redes sociais e site. O uso comercial por terceiros, a venda ou a cessão das fotos a outras empresas dependem de autorização por escrito do CONTRATADO.

Cláusula 12ª. A CONTRATANTE é responsável por informar previamente seus colaboradores e convidados sobre a cobertura fotográfica e por obter as autorizações exigidas pela legislação, inclusive pela Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Deverá também avisar o público com cartaz ou aviso visível no local do evento. Imagens de menores de idade só serão publicadas com autorização dos pais ou responsáveis legais.

Parágrafo único: se algum participante pedir a exclusão de sua imagem de qualquer publicação, a CONTRATANTE comunicará o CONTRATADO por escrito, que removerá a foto do material que estiver sob seu controle.

DOS DIREITOS AUTORAIS:

Cláusula 13ª. As fotos são de autoria do CONTRATADO, que mantém os direitos autorais sobre elas, nos termos da Lei nº 9.610/1998. A CONTRATANTE recebe licença não exclusiva e intransferível para usar as fotos nas finalidades previstas na Cláusula 11ª, sem alterá-las além dos ajustes de cor e enquadramento feitos pelo CONTRATADO.

Cláusula 14ª. O CONTRATADO poderá usar fotos do evento em seu portfólio e em sua divulgação, sem identificar pessoas, salvo objeção por escrito da CONTRATANTE.

DAS DISPOSIÇÕES GERAIS:

Cláusula 15ª. O CONTRATADO não garante o registro de pessoas ou momentos específicos, pois se trata de evento social sobre o qual não tem controle da movimentação de pessoas no local. Pedidos específicos devem ser enviados por escrito com antecedência mínima de 10 (dez) dias.

Cláusula 16ª. Qualquer alteração deste contrato deverá ser feita por escrito e assinada pelas partes.

Cláusula 17ª. As partes elegem o foro da comarca de SÃO PAULO - SP para dirimir quaisquer controvérsias oriundas deste contrato, ficando excluído qualquer outro por mais privilegiado que seja.

E, por acharem em perfeito acordo, em tudo quanto neste instrumento particular foi lavrado, obrigam-se a cumprir o presente contrato, assinando-o em duas vias de igual teor, na presença de 02 (duas) testemunhas.

SÃO PAULO, {{dataContratoExtenso}}.`
  },
  // Versão negociada: só para o contrato da TENCO. O modelo "confraternizacao" continua como estava.
  confraternizacao_negociada: {
    titulo: 'Contrato de prestação de serviços fotográficos — Confraternização de empresa (versão negociada)',
    confirmado: true,
    texto: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS FOTOGRÁFICOS — CONFRATERNIZAÇÃO DE EMPRESA

Pelo presente instrumento particular e na melhor forma do direito, de um lado, como:

CONTRATADO: ANDRÉ VITOR ARAÚJO, pessoa jurídica de direito privado inscrita no CNPJ sob nº 63.966.577/0001-72, com sede na Rua Washington Luiz, 193, Centro, Jacareí - SP, CEP 12308-620, neste ato representada por ANDRÉ VITOR ARAÚJO, brasileiro, solteiro, fotógrafo e editor de imagens, portador da cédula de identidade RG 39.736.761-2 e inscrito no CPF sob nº 413.804.828-60,

e, de outro lado, como:

CONTRATANTE: {{empresaRazaoSocial}}, pessoa jurídica de direito privado inscrita no CNPJ sob nº {{empresaCnpj}}, com sede na {{empresaEndereco}}, neste ato representada por {{representanteNome}}, {{representanteCargo}}.

Ajustam a celebração deste contrato de prestação de serviços fotográficos para a confraternização de fim de ano da CONTRATANTE, que se regerá pelas cláusulas e condições a seguir.

DO OBJETO DO CONTRATO:

Cláusula 1ª. É objeto do presente contrato a prestação de serviços de fotografia e edição de imagens para a confraternização de fim de ano da CONTRATANTE, descrita na Cláusula 4ª.

Cláusula 2ª. O serviço compreenderá, obrigatoriamente:

Item I: a presença de no mínimo 01 (um) fotógrafo no local indicado, podendo o CONTRATADO se fazer substituir por profissionais de sua confiança e contratar assistentes, se entender necessário à fiel execução do serviço, respondendo exclusivamente pela remuneração desses profissionais e por todos os encargos trabalhistas, previdenciários e fiscais a eles relativos, inexistindo vínculo empregatício entre a CONTRATANTE e o CONTRATADO ou sua equipe;

Item II: a permanência do(s) profissional(is) pelo período mínimo de {{horasCoberturaTexto}} de cobertura fotográfica;

Item III: a disponibilização das fotos à CONTRATANTE, com a entrega de todas as fotos boas selecionadas e tratadas em alta resolução, em uma galeria online, em quantidade mínima de {{minFotos}} fotos.

Parágrafo único: se, por decisão da CONTRATANTE, for solicitada a permanência do CONTRATADO além do período contratado, e houver disponibilidade de agenda, será devido o valor de R$ 300,00 (trezentos reais) por hora excedente. Esse valor refere-se somente às horas de cobertura fotográfica e não altera a quantidade de fotos impressas contratada.

Cláusula 3ª. O serviço inclui somente o tratamento básico de edição e a produção digital das fotos, que são entregues com tratamento de cores, contraste e ajustes técnicos.

Parágrafo único: edições específicas, como retoques de expressões faciais, de sinais ou do corpo, ou alteração do ambiente, serão cobradas à parte, com valor acertado entre as partes por escrito, inclusive por e-mail ou mensagem de WhatsApp.

DOS DADOS DO EVENTO:

Cláusula 4ª. O evento, a confraternização de fim de ano da CONTRATANTE, será realizado no dia {{dataEventoPonto}}, no {{localNome}}, {{localEndereco}}, com início às {{horaInicioTexto}} e término às {{horaFimTexto}}, com tolerância de {{toleranciaTexto}}, para mais ou para menos, além do período ajustado.

Parágrafo primeiro: após a assinatura deste contrato, se a CONTRATANTE quiser alterar a data ou o horário do evento, a realização do atendimento dependerá da agenda do CONTRATADO.

Parágrafo segundo: não havendo disponibilidade para atender a nova data, o CONTRATADO fica isento de qualquer responsabilidade pelo cancelamento.

DA ENTREGA:

Cláusula 5ª. O CONTRATADO entregará à CONTRATANTE, no prazo de 05 (cinco) dias úteis a partir da data do evento, um link de galeria online com as fotos realizadas, selecionadas e tratadas.

Parágrafo primeiro: se a CONTRATANTE quiser receber o material em mídia física ou por outro meio de transporte, os custos de envio serão pagos por ela.

Parágrafo segundo: a entrega do material fica condicionada à quitação total do valor deste contrato. Enquanto houver parcela em aberto, o CONTRATADO não está obrigado a entregar as fotos ou quaisquer outros materiais contratados.

Parágrafo terceiro: decorridos 90 (noventa) dias corridos da entrega, o CONTRATADO fica isento da obrigação de enviar à CONTRATANTE qualquer foto ou material.

DA REMUNERAÇÃO:

Cláusula 6ª. O valor deste contrato é de {{valorTotal}} ({{valorExtenso}}).

Parágrafo primeiro: {{condicoesPagamentoTexto}}

Parágrafo segundo: o pagamento será feito por transferência bancária ou Pix para conta de titularidade do CONTRATADO.

Parágrafo terceiro: caso a contratação inclua álbum do evento, o valor dele será pago junto com os serviços acima. Caso não inclua, a contratação do álbum será feita em separado.

Parágrafo quarto: as fotos instantâneas estão incluídas no valor deste contrato. O CONTRATADO imprimirá, durante o evento, no máximo 100 (cem) fotografias no formato 10x15cm, com impressora instantânea, e as entregará à CONTRATANTE no próprio local, observado o parágrafo segundo da Cláusula 5ª.

Cláusula 7ª. A desistência ou o cancelamento dos serviços deverá ser comunicado ao CONTRATADO com antecedência mínima de 10 (dez) dias da data do evento. A confirmação da data reserva a agenda do CONTRATADO e impede a contratação de outros clientes para o mesmo dia.

Parágrafo único: a inobservância desse prazo implicará no pagamento de multa compensatória equivalente a 50% (cinquenta por cento) do valor do contrato, sem prejuízo de juros de mora de 1% (um por cento) ao mês e correção monetária.

Cláusula 8ª. Em caso de força maior ou caso fortuito que impeça a realização do evento, como determinação de autoridade pública, as partes poderão acordar nova data, conforme a agenda do CONTRATADO. Não havendo nova data, as partes acertarão por escrito a destinação dos valores pagos.

DAS OBRIGAÇÕES DA CONTRATANTE:

Cláusula 9ª. A CONTRATANTE deverá fornecer ao CONTRATADO todas as informações necessárias à realização do serviço, incluindo a programação do evento e a lista de momentos ou pessoas prioritárias, como discursos, entrega de premiações e homenagens. Também deverá conceder livre acesso ao CONTRATADO e à sua equipe ao local do evento, assegurar pontos de energia para os equipamentos de fotografia e iluminação e reservar espaço adequado para a instalação.

DAS OBRIGAÇÕES DO CONTRATADO:

Cláusula 10ª. O CONTRATADO deverá estar presente no local e no horário contratados, entregar o material nos prazos da Cláusula 5ª e manter sigilo sobre as informações internas da empresa a que tiver acesso durante o evento, bem como não vender nem ceder as imagens a terceiros, utilizar as imagens exclusivamente para os fins deste contrato e excluí-las de seus arquivos após o prazo do parágrafo terceiro da Cláusula 5ª, ressalvado o disposto na Cláusula 14ª.

Parágrafo único: o não comparecimento do CONTRATADO implicará no pagamento integral à CONTRATANTE do valor do contrato, além de multa de 30% (trinta por cento).

DO USO DE IMAGEM E DA LGPD:

Cláusula 11ª. A CONTRATANTE poderá usar as fotos do evento em sua comunicação interna e nos canais oficiais da empresa, como intranet, e-mails, redes sociais e site. O uso comercial por terceiros, a venda ou a cessão das fotos a outras empresas dependem de autorização por escrito do CONTRATADO.

Cláusula 12ª. A CONTRATANTE é responsável por informar previamente seus colaboradores e convidados sobre a cobertura fotográfica e por obter as autorizações exigidas pela legislação, inclusive pela Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Deverá também avisar o público com cartaz ou aviso visível no local do evento. Imagens de menores de idade só serão publicadas com autorização dos pais ou responsáveis legais.

Parágrafo único: se algum participante pedir a exclusão de sua imagem de qualquer publicação, a CONTRATANTE comunicará o CONTRATADO por escrito, que removerá a foto do material que estiver sob seu controle.

DOS DIREITOS AUTORAIS:

Cláusula 13ª. As fotos são de autoria do CONTRATADO, que mantém os direitos autorais sobre elas, nos termos da Lei nº 9.610/1998. A CONTRATANTE recebe licença não exclusiva, intransferível, por prazo indeterminado e sem limitação territorial, para usar as fotos nas finalidades previstas na Cláusula 11ª, podendo realizar os recortes, redimensionamentos e adaptações de formato necessários à sua publicação, sem alterar o conteúdo das imagens.

Cláusula 14ª. O CONTRATADO somente poderá usar fotos do evento em seu portfólio e em sua divulgação mediante prévia autorização por escrito da CONTRATANTE, sem identificar pessoas.

DAS DISPOSIÇÕES GERAIS:

Cláusula 15ª. O CONTRATADO não garante o registro de pessoas ou momentos específicos, pois se trata de evento social sobre o qual não tem controle da movimentação de pessoas no local. Pedidos específicos devem ser enviados por escrito com antecedência mínima de 10 (dez) dias.

Cláusula 16ª. Qualquer alteração deste contrato deverá ser feita por escrito e assinada pelas partes.

Cláusula 17ª. As partes elegem o foro da comarca de SÃO PAULO - SP para dirimir quaisquer controvérsias oriundas deste contrato, ficando excluído qualquer outro por mais privilegiado que seja.

E, por acharem em perfeito acordo, em tudo quanto neste instrumento particular foi lavrado, obrigam-se a cumprir o presente contrato, assinando-o em duas vias de igual teor, na presença de 02 (duas) testemunhas.

SÃO PAULO, {{dataContratoExtenso}}.

CONTRATANTE:

______________________________________
{{empresaRazaoSocial}}
{{representanteNome}}

CONTRATADO:

______________________________________
ANDRÉ VITOR ARAÚJO

TESTEMUNHAS:

1. ______________________________________
CPF: ______________________

2. ______________________________________
CPF: ______________________`
  },
  equipe: {
    titulo: 'Contrato de prestação de serviços fotográficos (equipe)',
    confirmado: false,
    texto: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS FOTOGRÁFICOS (EQUIPE)
[TEXTO PROVISÓRIO: substituir pelo texto oficial]

Contratante: {{clienteNome}}, CPF {{clienteCpf}}.
Evento: {{tipoEvento}} de {{nomeCrianca}}, no dia {{dataEvento}}, das {{horaInicio}} às {{horaFim}}.
Local: {{localNome}}, {{localEndereco}}.
Equipe: {{fotografoEquipe}}.

1. Serviço: {{plano}}, com cobertura de {{horasCobertura}} horas e tolerância de {{toleranciaMin}} minutos.
2. Entregáveis: {{entregaveis}}. Mínimo de {{minFotos}} fotos tratadas.
3. Prazo de entrega: {{prazoEntregaDias}} dias úteis após o evento.
4. Valor total: {{valorTotal}}. Sinal de {{sinalPercent}}% na contratação.
5. Forma de pagamento: {{formaPagamento}}. {{condicoesPagamento}}

Contrato gerado em {{dataContrato}}.`
  },
  casamento: {
    titulo: 'Contrato de prestação de serviços fotográficos (casamento)',
    confirmado: false,
    texto: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS FOTOGRÁFICOS (CASAMENTO)
[TEXTO PROVISÓRIO: substituir pelo texto oficial]

Contratante: {{clienteNome}}, CPF {{clienteCpf}}.
Noivos: {{nomeCrianca}}.
Evento: {{tipoEvento}}, no dia {{dataEvento}}, das {{horaInicio}} às {{horaFim}}.
Local: {{localNome}}, {{localEndereco}}.

1. Serviço: {{plano}}, com cobertura de {{horasCobertura}} horas e tolerância de {{toleranciaMin}} minutos.
2. Entregáveis: {{entregaveis}}. Mínimo de {{minFotos}} fotos tratadas.
3. Prazo de entrega: {{prazoEntregaDias}} dias úteis após o evento.
4. Valor total: {{valorTotal}}. Sinal de {{sinalPercent}}% na contratação.
5. Forma de pagamento: {{formaPagamento}}. {{condicoesPagamento}}

Contrato gerado em {{dataContrato}}.`
  }
};

// Libera a criação de contratos de um modelo (só quando o texto dele estiver conferido)
export const modeloLiberado = modelo => MODELOS[modelo]?.confirmado === true;

// ── Números, datas e valores por extenso (para o texto dos contratos) ─────────
const UNIDADES = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CENTENAS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
const HORAS_EXTENSO = ['', '01 (um)', '02 (dois)', '03 (três)', '04 (quatro)', '05 (cinco)', '06 (seis)', '07 (sete)', '08 (oito)', '09 (nove)', '10 (dez)', '11 (onze)', '12 (doze)'];
const MINUTOS_EXTENSO = { 5: 'cinco', 10: 'dez', 15: 'quinze', 20: 'vinte', 30: 'trinta', 45: 'quarenta e cinco', 60: 'sessenta' };
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function ateNoventaNove(n) {
  if (n < 20) return UNIDADES[n];
  const u = n % 10;
  return DEZENAS[Math.floor(n / 10)] + (u ? ' e ' + UNIDADES[u] : '');
}
function ateNovecentosNoventaNove(n) {
  if (n === 100) return 'cem';
  const c = Math.floor(n / 100), r = n % 100;
  return [c ? CENTENAS[c] : '', r ? ateNoventaNove(r) : ''].filter(Boolean).join(' e ');
}
function inteiroPorExtenso(n) {
  if (n === 0) return 'zero';
  const milhares = Math.floor(n / 1000), resto = n % 1000;
  const partes = [];
  if (milhares) partes.push(milhares === 1 ? 'mil' : `${ateNovecentosNoventaNove(milhares)} mil`);
  if (resto) {
    const liga = milhares && (resto < 100 || resto % 100 === 0) ? 'e ' : '';
    partes.push(liga + ateNovecentosNoventaNove(resto));
  }
  return partes.join(' ');
}
// 1140 → "mil cento e quarenta reais"; 1050.5 → "mil e cinquenta reais e cinquenta centavos"
export function valorPorExtenso(valor) {
  const total = Math.round(Math.max(0, Number(valor) || 0) * 100);
  const reais = Math.floor(total / 100), centavos = total % 100;
  if (reais > 999999) return '';
  let texto = inteiroPorExtenso(reais) + (reais === 1 ? ' real' : ' reais');
  if (centavos) texto += ` e ${inteiroPorExtenso(centavos)} ${centavos === 1 ? 'centavo' : 'centavos'}`;
  return texto;
}
const dataPonto = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(iso || '');
};
const dataExtenso = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? `${m[3]} DE ${MESES[Number(m[2]) - 1].toUpperCase()} DE ${m[1]}` : String(iso || '');
};
const horaTexto = hhmm => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
  return m ? `${m[1].padStart(2, '0')}h${m[2]}min` : String(hhmm || '');
};
const horasTexto = n => (Number.isInteger(n) && n >= 1 && n <= 12 ? `${HORAS_EXTENSO[n]} horas` : `${n} horas`);
const toleranciaTexto = n => (MINUTOS_EXTENSO[n] ? `${String(n).padStart(2, '0')} min (${MINUTOS_EXTENSO[n]} minutos)` : `${n} min`);

// ── Utilidades ────────────────────────────────────────────────────────────────
// Link do contrato: o código antigo (24 caracteres) ou o final escolhido + código (ex.: aniversario1anogustavo-k7p3qz8x)
const TOKEN_RE = /^[A-Za-z0-9_-]{12,64}$/;
const ALFABETO_CODIGO = 'abcdefghijklmnopqrstuvwxyz0123456789';

export const novoToken = () => crypto.randomBytes(18).toString('base64url');
// Código de 8 caracteres (36^8 combinações): é ele que impede adivinhar o link
const codigoAleatorio = (n = 8) => Array.from({ length: n }, () => ALFABETO_CODIGO[crypto.randomInt(ALFABETO_CODIGO.length)]).join('');
// Só letras minúsculas, números e hífens (sem acento, espaço ou barra), no máximo 50 caracteres
export const nomeDoLink = texto => String(texto ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 50)
  .replace(/-+$/, '');
export const novoTokenComNome = nome => {
  const base = nomeDoLink(nome);
  return base ? `${base}-${codigoAleatorio()}` : novoToken();
};
export const novoProtocolo = () =>
  'AV-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
export const tokenValido = t => TOKEN_RE.test(String(t || ''));

export function tokenDe(req) {
  const q = req.query?.token;
  if (q && tokenValido(q)) return String(q);
  const m = /\/contracts\/([^/?#]+)/.exec(req.url || '');
  const t = m ? decodeURIComponent(m[1]) : '';
  return tokenValido(t) ? t : '';
}

// Senha do gerador: compara por HMAC, para não vazar o tamanho nem o conteúdo da senha.
// Devolve true/false, ou 'nao_configurada' se a variável ainda não existe no Vercel.
export function senhaConfere(recebida) {
  const esperada = process.env.GERADOR_SENHA_ADMIN || '';
  if (!esperada) return 'nao_configurada';
  const h = s => crypto.createHmac('sha256', 'gerador-senha').update(String(s)).digest();
  return crypto.timingSafeEqual(h(recebida || ''), h(esperada));
}

export function origemDe(req) {
  if (process.env.GERADOR_URL_PUBLICA) return process.env.GERADOR_URL_PUBLICA.replace(/\/$/, '');
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host || 'crm-andre-vitor.vercel.app';
  return `https://${host}`;
}

export function cors(res, metodos) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', metodos);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Password');
}

export function lerCorpo(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  return b && typeof b === 'object' ? b : {};
}

// ── Banco (Firebase, caminho contratos26/<token>) ─────────────────────────────
const urlFb = caminho => `${FB_DB}/${caminho}.json${auth}`;
export async function fbLer(caminho) {
  const r = await fetch(urlFb(caminho));
  if (!r.ok) throw new Error(`Firebase respondeu ${r.status}`);
  return r.json();
}
export async function fbGravar(caminho, valor) {
  const r = await fetch(urlFb(caminho), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valor) });
  if (!r.ok) throw new Error(`Firebase respondeu ${r.status}`);
}
export async function fbApagar(caminho) {
  const r = await fetch(urlFb(caminho), { method: 'DELETE' });
  if (!r.ok) throw new Error(`Firebase respondeu ${r.status}`);
}

// ── Dados e texto ─────────────────────────────────────────────────────────────
export function limpaDados(body) {
  const d = {};
  for (const [campo, max] of Object.entries(LIMITES)) d[campo] = String(body?.[campo] ?? '').trim().slice(0, max);
  for (const campo of NUMEROS) {
    const n = Number(body?.[campo]);
    d[campo] = Number.isFinite(n) ? n : 0;
  }
  const modelo = String(body?.contractModel || 'padrao');
  d.contractModel = MODELOS_VALIDOS.includes(modelo) ? modelo : 'padrao';
  const sexo = String(body?.clientSex || '').toLowerCase();
  d.clientSex = ['feminino', 'masculino'].includes(sexo) ? sexo : '';
  // data do pagamento total (saldo) da confraternização: só aceita AAAA-MM-DD
  d.saldoDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body?.saldoDate ?? '')) ? String(body.saldoDate) : '';
  // prazo do saldo no contrato de festa: até 5 dias antes da festa (texto aprovado), até a entrega das fotos, ou à vista (sem saldo)
  d.prazoSaldo = body?.prazoSaldo === 'entrega' ? 'entrega' : body?.prazoSaldo === 'avista' ? 'avista' : '5dias';
  return d;
}

const dataBR = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso || '');
};
const moeda = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' ');

// Condições de pagamento digitadas entram no contrato como foram escritas, só com ponto final no fim
const comPontoFinal = t => { const s = String(t || '').trim(); return s && !/[.!?]$/.test(s) ? `${s}.` : s; };

export function renderizaTexto(modelo, d) {
  const m = MODELOS[modelo] || MODELOS.padrao;
  // prazo do saldo da festa; à vista não há saldo restante, então a frase do saldo não sai
  const prazoSaldoTxt = d.prazoSaldo === 'entrega' ? 'até a data prevista para a entrega das fotos' : 'em até 05 (cinco) dias antes da data do evento';
  // Item III da festa: o que foi contratado (o campo do formulário). Sem texto, usa o padrão de fotos.
  const entregasItem3 = String(d.deliverables || '').trim();
  const itemIIIEntregas = entregasItem3
    ? (entregasItem3.includes('\n') ? '\n' + entregasItem3 : ' ' + entregasItem3)
    : ` A disponibilização das fotos à CONTRATANTE; Entrega de todas as fotos boas selecionadas e tratadas em alta resolução disponibilizadas em uma galeria online, sendo mínimo de ${d.minPhotos} fotos.`;
  const v = {
    clienteNome: d.clientName, clienteCpf: d.clientCpf, nomeCrianca: d.childName, tipoEvento: d.eventType,
    dataEvento: dataBR(d.eventDate), horaInicio: d.startTime, horaFim: d.endTime,
    localNome: d.venueName, localEndereco: d.venueAddress, plano: d.planName, entregaveis: d.deliverables,
    horasCobertura: d.coverageHours, toleranciaMin: d.toleranceMinutes, minFotos: d.minPhotos,
    prazoEntregaDias: d.deliveryBusinessDays, valorTotal: moeda(d.totalAmount), sinalPercent: d.depositPercent,
    formaPagamento: d.paymentMethod, condicoesPagamento: d.paymentTerms, dataContrato: dataBR(d.contractDate),
    fotografoEquipe: d.teamPhotographer,
    // confraternização de empresa: empresa, representante legal e valores da reserva (50%) e do saldo
    empresaRazaoSocial: d.companyName, empresaCnpj: d.companyCnpj, empresaEndereco: d.companyAddress,
    representanteNome: d.repName, representanteCargo: d.repRole, dataSaldo: dataBR(d.saldoDate),
    prazoSaldo: prazoSaldoTxt,
    percentualReserva: d.prazoSaldo === 'avista' ? '100%' : '50%',
    frasePrazoSaldo: d.prazoSaldo === 'avista' ? '' : ` O valor restante deverá ser pago ${prazoSaldoTxt}.`,
    valorReservaTexto: moeda(d.totalAmount / 2), valorSaldoTexto: moeda(d.totalAmount - d.totalAmount / 2),
    condicoesPagamentoTexto: comPontoFinal(d.paymentTerms),
    itemIIIEntregas,
    // campos do texto de festas (padrao)
    tipoEventoMin: String(d.eventType || '').toLowerCase(),
    dataEventoPonto: dataPonto(d.eventDate),
    horaInicioTexto: horaTexto(d.startTime), horaFimTexto: horaTexto(d.endTime),
    horasCoberturaTexto: horasTexto(d.coverageHours),
    toleranciaTexto: toleranciaTexto(d.toleranceMinutes),
    valorExtenso: valorPorExtenso(d.totalAmount),
    dataContratoExtenso: dataExtenso(d.contractDate),
    // gênero da contratante: feminino (brasileira, inscrita) ou masculino (brasileiro, inscrito)
    brasileiroGenero: d.clientSex === 'masculino' ? 'brasileiro' : d.clientSex === 'feminino' ? 'brasileira' : 'brasileiro(a)',
    inscritoGenero: d.clientSex === 'masculino' ? 'inscrito' : d.clientSex === 'feminino' ? 'inscrita' : 'inscrito(a)'
  };
  return m.texto.replace(/\{\{(\w+)\}\}/g, (_, chave) => String(v[chave] ?? ''));
}

// Resposta de status: os nomes são os que o CRM já lê (acceptanceId, summaryPdfUrl...)
export function visaoStatus(reg, origem) {
  const aceito = reg.status === 'accepted';
  return {
    status: reg.status,
    contractVersion: reg.versao,
    contractUrl: `${origem}/contrato/${reg.token}`,
    acceptedAt: reg.aceiteEm || null,
    acceptanceId: reg.protocolo || null,
    imageConsent: reg.usoImagem || null,
    summaryPdfUrl: aceito ? `${origem}/contrato/${reg.token}?impressao=1` : null
  };
}

// O que a página pública do contrato mostra para a cliente
export function visaoContrato(reg) {
  return {
    status: reg.status,
    titulo: (MODELOS[reg.modelo] || MODELOS.padrao).titulo,
    texto: reg.texto,
    versao: reg.versao,
    criadoEm: reg.criadoEm,
    aceiteEm: reg.aceiteEm || null,
    protocolo: reg.protocolo || null,
    usoImagem: reg.usoImagem || null,
    nomeAceite: reg.nomeAceite || null
  };
}
