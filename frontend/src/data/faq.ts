import { z } from 'astro/zod';

export const FAQ_CATEGORIES = ['evento', 'batalhas', 'acesso', 'acervo'] as const;
export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export const faqItemSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/),
  question: z.string().trim().min(10),
  answer: z.string().trim().min(20),
  category: z.enum(FAQ_CATEGORIES),
});

export type FaqItem = z.infer<typeof faqItemSchema>;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'evento-gratuito-familias',
    question: 'O Encontro Cultural de Ouro Branco é gratuito e aberto para famílias?',
    answer:
      'Sim. O Encontro Cultural de Ouro Branco - Alagoas nasce como encontro comunitário de acesso gratuito na cidade, aberto a crianças, jovens, familiares e admiradores da cultura Hip Hop, Breaking e Free Step.',
    category: 'evento',
  },
  {
    id: 'proxima-edicao-quando',
    question: 'Quando acontece a próxima edição do Encontro Cultural de Ouro Branco - Alagoas?',
    answer:
      'A próxima edição está em fase de preparação. Assim que a organização confirmar data, local e inscrições oficiais, este portal será atualizado imediatamente no topo da página inicial e na seção de Programação.',
    category: 'evento',
  },
  {
    id: 'batalha-kids-iniciantes',
    question: 'Como funciona a Batalha Kids? Crianças iniciantes podem participar?',
    answer:
      'A Batalha Kids foi criada justamente para acolher crianças e pré-adolescentes — inclusive quem está dando os primeiros passos no Breaking ou na dança urbana — em um ambiente seguro, educativo e de incentivo positivo.',
    category: 'batalhas',
  },
  {
    id: 'modalidades-ecob',
    question: 'Quais modalidades fazem parte do Encontro Cultural?',
    answer:
      'A 5ª Edição destaca as duas modalidades principais de Breaking do encontro: Breaking 1vs1 e Breaking 2vs2. Cada modalidade valoriza fundação, musicalidade, originalidade e respeito na roda.',
    category: 'batalhas',
  },
  {
    id: 'participacao-outras-cidades-nordeste',
    question: 'B-Boys, B-Girls e crews de outras cidades do Nordeste podem participar?',
    answer:
      'Com certeza. Desde as primeiras edições o Encontro Cultural de Ouro Branco - Alagoas recebe dançarinos de várias cidades do Sertão Alagoano e de outros estados do Nordeste — como Inhapi - AL e Aracaju - SE registrados no acervo de 2019.',
    category: 'acesso',
  },
  {
    id: 'como-chegar-ouro-branco-al',
    question: 'Como chegar a Ouro Branco - AL no Alto Sertão Alagoano?',
    answer:
      'Ouro Branco fica no Alto Sertão de Alagoas, com acesso rodoviário principal pela AL-130 ligando o município a Santana do Ipanema e Maravilha, além da conexão estadual com a divisa de Pernambuco.',
    category: 'acesso',
  },
  {
    id: 'uso-creditos-acervo',
    question: 'Posso compartilhar os registros do Arquivo Vivo 2017–2020? Como dar créditos?',
    answer:
      'Sim! O Arquivo Vivo preserva a memória coletiva do Encontro Cultural de Ouro Branco - Alagoas entre 2017 e 2020. Ao compartilhar fotos ou vídeos, mantenha os créditos dos dançarinos, crews e registradores indicados em cada item (como JRproductions e Jhonw Oficial).',
    category: 'acervo',
  },
].map((faq) => faqItemSchema.parse(faq));
