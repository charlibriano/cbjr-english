/* Temporada 1 dos episódios do dia: Alexandre, fã de Santos, conta a história do Charlie Brown Jr. na Califórnia.
   Os personagens e a viagem são inventados. O que se fala da banda (datas, discos, nomes, prêmios) é fato
   conferido; nenhuma fala é atribuída aos músicos e nenhuma letra de música é reproduzida.
   lines  = cena para ouvir (w diz quem fala: "a" é o Alexandre, o resto está em cast)
   m      = expressão de quem fala: n normal, h contente, w preocupado, a bravo, s surpreso
   quiz   = perguntas de compreensão; a primeira opção é sempre a certa (embaralhada na tela)
   speak  = frases para falar; "say" traz todas as respostas aceitas, a primeira é a de referência
   words  = palavras-chave apresentadas antes da cena
   build  = frases novas com o truque do episódio, que não aparecem na cena
   band   = Quiz 013: pergunta sobre a banda em inglês; a primeira opção é a certa
   hook   = o gancho do fim, que abre o episódio seguinte
   Áudios em assets/voz/, com nome pela posição: e1l0 (cena), e1q0 e e1s0 (falar), e1w0, e1b0, e1k0 (quiz da banda).
   Se uma frase mudar aqui, o áudio dela precisa ser gravado de novo e EP_VOZ_V, no episodio.js, aumenta. */
window.EPISODIOS=[
{title:"What band?",pt:"Que banda?",scene:"airport",
 cast:{"o": {"name": "Officer Reed", "look": "reed", "voice": "am_onyx"}},
 recap:"Alexandre é de Santos e fã do Charlie Brown Jr. Ele foi convidado para contar a história da banda num show na Califórnia. Em inglês.",
 tip:"**I'm here to** + verbo diz o motivo: I'm here to talk about a band.",
 words:[
  {"en": "a tour", "pt": "uma turnê"},
  {"en": "a singer", "pt": "um vocalista"},
  {"en": "a cartoon", "pt": "um desenho animado"},
  {"en": "a coconut stand", "pt": "uma barraca de coco"},
  {"en": "to talk about", "pt": "falar sobre"}],
 build:[
  {"pt": "Estou aqui para ver um show.", "say": ["I'm here to see a show.", "I'm here to watch a show.", "I'm here to see a concert."]},
  {"pt": "Estou aqui para aprender inglês.", "say": ["I'm here to learn English."]},
  {"pt": "Estou aqui para falar com você.", "say": ["I'm here to talk to you.", "I'm here to speak to you.", "I'm here to talk with you."]}],
 lines:[
  {"w": "o", "m": "n", "en": "Good morning. Are you here for a tour?", "pt": "Bom dia. Você está aqui para uma turnê?"},
  {"w": "a", "m": "h", "en": "No, I'm here to talk about a band.", "pt": "Não, estou aqui para falar de uma banda."},
  {"w": "o", "m": "n", "en": "Which band?", "pt": "Qual banda?"},
  {"w": "a", "m": "h", "en": "Charlie Brown Jr. They're from Santos, Brazil.", "pt": "Charlie Brown Jr. Eles são de Santos, no Brasil."},
  {"w": "o", "m": "s", "en": "Charlie Brown? Like the cartoon?", "pt": "Charlie Brown? Igual ao desenho?"},
  {"w": "a", "m": "n", "en": "Yes! It was a drawing on a coconut stand.", "pt": "Isso! Era um desenho numa barraca de coco."},
  {"w": "o", "m": "s", "en": "A coconut stand?", "pt": "Uma barraca de coco?"},
  {"w": "a", "m": "h", "en": "The singer hit it with his car.", "pt": "O vocalista bateu nela com o carro."},
  {"w": "o", "m": "h", "en": "Great story! Welcome to California.", "pt": "Ótima história! Bem-vindo à Califórnia."}],
 quiz:[
  {"q": "De onde saiu o nome da banda?", "o": ["De um desenho numa barraca de coco", "De um filme de skate", "Do apelido do baterista"]},
  {"q": "O que o Alexandre foi fazer na Califórnia?", "o": ["Falar de uma banda", "Vender coco", "Comprar um carro"]}],
 speak:[
  {"w": "o", "them": "Are you here for a tour?", "pt": "Não, estou aqui para falar de uma banda.", "say": ["No, I'm here to talk about a band.", "I'm here to talk about a band."]},
  {"w": "o", "them": "Which band?", "pt": "É Charlie Brown Jr.", "say": ["It's Charlie Brown Jr.", "Charlie Brown Jr.", "The name is Charlie Brown Jr."]},
  {"w": "o", "them": "Where are they from?", "pt": "Eles são de Santos, no Brasil.", "say": ["They're from Santos, Brazil.", "They're from Santos in Brazil.", "From Santos, Brazil.", "They're from Brazil."]},
  {"w": "o", "them": "What kind of music is it?", "pt": "É rock com rap e reggae.", "say": ["It's rock with rap and reggae.", "Rock with rap and reggae.", "It's rock, rap and reggae."]},
  {"w": "o", "them": "Do you like them?", "pt": "Eles são minha banda favorita.", "say": ["They're my favorite band.", "Yes, they're my favorite band."]}],
 band:[
  {"q": "When did the band start?", "pt": "Quando a banda começou?", "o": ["1992", "1997", "2003", "1985"], "en": "The band started in Santos in 1992.", "note": "A banda começou em Santos, em 1992."},
  {"q": "Who was the singer?", "pt": "Quem era o vocalista?", "o": ["Chorão", "Champignon", "Marcão", "Pelado"], "en": "Chorão was the singer. His real name was Alexandre.", "note": "Chorão era o vocalista. O nome dele de verdade era Alexandre."},
  {"q": "Why is there a \"Jr.\" in the name?", "pt": "Por que tem um \"Jr.\" no nome?", "o": ["They were \"sons of rock\"", "The drummer was called Junior", "It was their first show", "The label asked for it"], "en": "They said they were sons of rock.", "note": "Eles diziam que eram filhos do rock."}],
 hook:"Na esteira das malas, falta uma: o case preto com todos os discos do Charlie Brown Jr. que o Alexandre levou para o show."},

{title:"The lost albums",pt:"Os discos perdidos",scene:"baggage",
 cast:{"o": {"name": "Dana", "look": "dana", "voice": "af_sarah"}},
 recap:"O case com os discos do Charlie Brown Jr. não apareceu na esteira do aeroporto.",
 tip:"**Can't** já é a negativa: I can't find it. Não precisa de don't.",
 words:[
  {"en": "to find", "pt": "achar"},
  {"en": "a black case", "pt": "um case preto"},
  {"en": "a gold star", "pt": "uma estrela dourada"},
  {"en": "inside", "pt": "dentro"},
  {"en": "an album", "pt": "um disco"}],
 build:[
  {"pt": "Não consigo achar meu telefone.", "say": ["I can't find my phone."]},
  {"pt": "Não consigo ouvir a música.", "say": ["I can't hear the music.", "I can't hear the song."]},
  {"pt": "Não consigo abrir a porta.", "say": ["I can't open the door."]}],
 lines:[
  {"w": "o", "m": "h", "en": "Hi! Can I help you?", "pt": "Oi! Posso ajudar?"},
  {"w": "a", "m": "w", "en": "Yes, please. I can't find my case.", "pt": "Sim, por favor. Não consigo achar meu case."},
  {"w": "o", "m": "w", "en": "What does it look like?", "pt": "Como ele é?"},
  {"w": "a", "m": "n", "en": "It's black, with a gold star.", "pt": "É preto, com uma estrela dourada."},
  {"w": "o", "m": "n", "en": "What's inside?", "pt": "O que tem dentro?"},
  {"w": "a", "m": "w", "en": "All my Charlie Brown Jr. albums.", "pt": "Todos os meus discos do Charlie Brown Jr."},
  {"w": "o", "m": "s", "en": "How many albums?", "pt": "Quantos discos?"},
  {"w": "a", "m": "n", "en": "Ten studio albums. The first is from 1997.", "pt": "Dez discos de estúdio. O primeiro é de 1997."},
  {"w": "o", "m": "s", "en": "Wait. Look at this camera.", "pt": "Espere. Olhe esta câmera."}],
 quiz:[
  {"q": "O que tem dentro do case?", "o": ["Os discos do Charlie Brown Jr.", "Uma guitarra", "Roupas para o show"]},
  {"q": "De que ano é o primeiro disco?", "o": ["1997", "1992", "2003"]}],
 speak:[
  {"w": "o", "them": "Can I help you?", "pt": "Não consigo achar meu case.", "say": ["I can't find my case.", "Yes, I can't find my case.", "Yes, please. I can't find my case."]},
  {"w": "o", "them": "What does it look like?", "pt": "É preto, com uma estrela dourada.", "say": ["It's black, with a gold star.", "It's black and it has a gold star.", "Black, with a gold star."]},
  {"w": "o", "them": "What's inside?", "pt": "Meus discos favoritos.", "say": ["My favorite albums.", "My favorite records."]},
  {"w": "o", "them": "How many albums are there?", "pt": "São dez discos de estúdio.", "say": ["There are ten studio albums.", "Ten studio albums.", "Ten albums."]},
  {"w": "o", "them": "When did the first one come out?", "pt": "Saiu em 1997.", "say": ["It came out in 1997.", "In 1997."]}],
 band:[
  {"q": "What was the band's first album?", "pt": "Qual foi o primeiro disco da banda?", "o": ["Transpiração Contínua Prolongada", "Preço Curto... Prazo Longo", "Bocas Ordinárias", "Nadando com os Tubarões"], "en": "Their first album came out in 1997.", "note": "O primeiro disco deles saiu em 1997."},
  {"q": "Which album came out in 2000?", "pt": "Qual disco saiu em 2000?", "o": ["Nadando com os Tubarões", "Imunidade Musical", "Bocas Ordinárias", "La Familia 013"], "en": "\"Tubarões\" means \"sharks\" in English.", "note": "\"Tubarões\" é \"sharks\" em inglês."},
  {"q": "What did they record for MTV in 2003?", "pt": "O que eles gravaram para a MTV em 2003?", "o": ["An acoustic show", "A cartoon", "A movie", "A skate video"], "en": "The acoustic album came out in 2003.", "note": "O disco acústico saiu em 2003."}],
 hook:"Na gravação, um homem de chapéu lê o nome da banda colado no case, sorri e leva tudo embora."},

{title:"Who's singing?",pt:"Quem está cantando?",scene:"taxi",
 cast:{"o": {"name": "Rosa", "look": "rosa", "voice": "af_nicole"}, "x": {"name": "Desconhecido", "look": "shadow", "voice": "bm_george"}},
 recap:"Um homem de chapéu levou o case com os discos. Alexandre pega um táxi para o hotel.",
 tip:"**Can I** + verbo serve para pedir licença: Can I play a song?",
 words:[
  {"en": "a song", "pt": "uma música"},
  {"en": "to sing", "pt": "cantar"},
  {"en": "to play a song", "pt": "tocar uma música"},
  {"en": "the lyrics", "pt": "a letra da música"},
  {"en": "a voice", "pt": "uma voz"}],
 build:[
  {"pt": "Posso pagar com cartão?", "say": ["Can I pay by card?", "Can I pay with a card?", "Can I pay with card?"]},
  {"pt": "Posso abrir a janela?", "say": ["Can I open the window?"]},
  {"pt": "Posso sentar aqui?", "say": ["Can I sit here?"]}],
 lines:[
  {"w": "o", "m": "h", "en": "Hello! Where are you going?", "pt": "Olá! Para onde você vai?"},
  {"w": "a", "m": "n", "en": "To the Ocean Hotel. Can I play a song?", "pt": "Para o Hotel Ocean. Posso tocar uma música?"},
  {"w": "o", "m": "h", "en": "Of course! Wow, who's singing?", "pt": "Claro! Uau, quem está cantando?"},
  {"w": "a", "m": "h", "en": "That's Chorão. He wrote the lyrics, too.", "pt": "É o Chorão. Ele também escreveu a letra."},
  {"w": "o", "m": "n", "en": "I don't understand the words, but I love it.", "pt": "Não entendo as palavras, mas adorei."},
  {"w": "a", "m": "n", "en": "He sings about real life.", "pt": "Ele canta sobre a vida real."},
  {"w": "o", "m": "s", "en": "Is that your phone?", "pt": "É o seu telefone?"},
  {"w": "a", "m": "s", "en": "Hello? Who is this?", "pt": "Alô? Quem é?"},
  {"w": "x", "m": "n", "en": "I have your albums. Don't call the police.", "pt": "Estou com os seus discos. Não chame a polícia."}],
 quiz:[
  {"q": "Sobre o que o Chorão canta, segundo o Alexandre?", "o": ["Sobre a vida real", "Sobre carros", "Sobre o hotel"]},
  {"q": "O que a voz no telefone pede?", "o": ["Para não chamar a polícia", "Para tocar outra música", "Para voltar ao aeroporto"]}],
 speak:[
  {"w": "o", "them": "It's very quiet in here.", "pt": "Posso tocar uma música?", "say": ["Can I play a song?", "Can I play some music?"]},
  {"w": "o", "them": "Who's singing?", "pt": "É o meu vocalista favorito.", "say": ["That's my favorite singer.", "It's my favorite singer.", "He's my favorite singer."]},
  {"w": "o", "them": "What does he sing about?", "pt": "Ele canta sobre a vida real.", "say": ["He sings about real life.", "About real life."]},
  {"w": "o", "them": "I love his voice!", "pt": "Ele também escreveu a letra.", "say": ["He wrote the lyrics, too.", "He also wrote the lyrics.", "He wrote the lyrics."]},
  {"w": "x", "them": "Hello.", "pt": "Quem é?", "say": ["Who is this?", "Who's this?", "Who is it?"]}],
 band:[
  {"q": "What instrument did Champignon play?", "pt": "Que instrumento o Champignon tocava?", "o": ["The bass", "The drums", "The guitar", "The piano"], "en": "Champignon played the bass.", "note": "Champignon tocava baixo."},
  {"q": "Who played the drums on the first album?", "pt": "Quem tocava bateria no primeiro disco?", "o": ["Pelado", "Marcão", "Thiago", "Champignon"], "en": "Pelado was the drummer until 2005.", "note": "Pelado foi o baterista até 2005."},
  {"q": "Which song opened the TV series Malhação?", "pt": "Qual música abria a Malhação?", "o": ["Te Levar", "Confisco", "Lugar ao Sol", "Rubão"], "en": "It was on TV from 1999 to 2006.", "note": "Tocou na TV de 1999 a 2006."}],
 hook:"A ligação cai. Rosa aumenta o som, canta junto sem saber a letra e diz: \"Aquela voz no telefone... eu conheço.\""},

{title:"Room 013",pt:"O quarto 013",scene:"hotel",
 cast:{"o": {"name": "Kevin", "look": "kevin", "voice": "am_puck"}},
 recap:"O desconhecido ligou: ele está com os discos do Charlie Brown Jr.",
 tip:"**I miss you** é o jeito de dizer \"saudade\" em inglês. Vale para gente, lugar e tempo.",
 words:[
  {"en": "a reservation", "pt": "uma reserva"},
  {"en": "the area code", "pt": "o DDD"},
  {"en": "together", "pt": "juntos"},
  {"en": "to miss", "pt": "sentir saudade"},
  {"en": "a letter", "pt": "uma carta"}],
 build:[
  {"pt": "Sinto saudade de você.", "say": ["I miss you."]},
  {"pt": "Sinto saudade do Brasil.", "say": ["I miss Brazil."]},
  {"pt": "Sinto saudade da minha família.", "say": ["I miss my family."]}],
 lines:[
  {"w": "o", "m": "h", "en": "Welcome! Do you have a reservation?", "pt": "Bem-vindo! Você tem uma reserva?"},
  {"w": "a", "m": "n", "en": "Yes, I do. I'm Alexandre.", "pt": "Tenho, sim. Eu sou o Alexandre."},
  {"w": "o", "m": "n", "en": "Here it is. Room zero thirteen.", "pt": "Aqui está. Quarto 013."},
  {"w": "a", "m": "s", "en": "No way! That's our number!", "pt": "Não acredito! Esse é o nosso número!"},
  {"w": "o", "m": "s", "en": "Your number?", "pt": "Seu número?"},
  {"w": "a", "m": "h", "en": "It's the area code of Santos, the band's city.", "pt": "É o DDD de Santos, a cidade da banda."},
  {"w": "o", "m": "n", "en": "Are they still together?", "pt": "Eles ainda estão juntos?"},
  {"w": "a", "m": "w", "en": "No. Chorão died in 2013. We miss him.", "pt": "Não. O Chorão morreu em 2013. A gente sente saudade."},
  {"w": "o", "m": "w", "en": "I'm sorry. Oh, this letter is for you.", "pt": "Sinto muito. Ah, esta carta é para você."}],
 quiz:[
  {"q": "O que é o 013?", "o": ["O DDD de Santos", "O ano do primeiro disco", "O preço do quarto"]},
  {"q": "O que o Kevin entrega no final?", "o": ["Uma carta", "Um disco", "Uma chave errada"]}],
 speak:[
  {"w": "o", "them": "Can I help you?", "pt": "Eu tenho uma reserva.", "say": ["I have a reservation.", "Yes, I have a reservation."]},
  {"w": "o", "them": "Your room is zero thirteen.", "pt": "Esse é o nosso número!", "say": ["That's our number!", "That is our number."]},
  {"w": "o", "them": "What does it mean?", "pt": "É o DDD de Santos.", "say": ["It's the area code of Santos.", "It's the Santos area code.", "It's the area code for Santos."]},
  {"w": "o", "them": "Do you still listen to the band?", "pt": "Sim, todos os dias.", "say": ["Yes, every day.", "Yes, I do. Every day.", "Every day."]},
  {"w": "o", "them": "I'm sorry about the singer.", "pt": "A gente sente saudade dele.", "say": ["We miss him.", "Thank you. We miss him."]}],
 band:[
  {"q": "What was the band's last studio album?", "pt": "Qual foi o último disco de estúdio?", "o": ["La Familia 013", "Camisa 10", "Bocas Ordinárias", "Imunidade Musical"], "en": "It came out in October 2013.", "note": "Ele saiu em outubro de 2013."},
  {"q": "Where was Chorão born?", "pt": "Onde o Chorão nasceu?", "o": ["São Paulo", "Santos", "Rio de Janeiro", "Curitiba"], "en": "He was born in São Paulo, but his home was Santos.", "note": "Ele nasceu em São Paulo, mas a casa dele era Santos."},
  {"q": "What is 013?", "pt": "O que é 013?", "o": ["The area code of Santos", "A song from 1997", "A skate trick", "A radio station"], "en": "Fans use the number to talk about Santos.", "note": "Os fãs usam o número para falar de Santos."}],
 hook:"No envelope, só uma frase: \"Café Luna. Amanhã, nove horas. Traga uma boa história da banda.\""},

{title:"The man from Santos",pt:"O homem de Santos",scene:"cafe",
 cast:{"o": {"name": "Mia", "look": "mia", "voice": "af_bella"}, "x": {"name": "Ben", "look": "ben", "voice": "bm_george"}},
 recap:"Um bilhete marcou um encontro no Café Luna. Quem levou os discos vai estar lá.",
 tip:"Na hora de pedir, **I'd like** soa mais educado do que I want.",
 words:[
  {"en": "to take", "pt": "pegar"},
  {"en": "to live", "pt": "morar"},
  {"en": "young", "pt": "jovem"},
  {"en": "a small bar", "pt": "um bar pequeno"},
  {"en": "before", "pt": "antes"}],
 build:[
  {"pt": "Eu gostaria de uma água, por favor.", "say": ["I'd like some water, please.", "I'd like a water, please.", "I would like water, please."]},
  {"pt": "Eu gostaria de uma mesa para dois.", "say": ["I'd like a table for two.", "I'd like a table for two, please."]},
  {"pt": "Eu gostaria de ouvir uma música.", "say": ["I'd like to hear a song.", "I'd like to listen to a song.", "I'd like to listen to a music."]}],
 lines:[
  {"w": "o", "m": "h", "en": "Hi there. What would you like?", "pt": "Olá. O que você gostaria?"},
  {"w": "a", "m": "n", "en": "I'd like a black coffee, please.", "pt": "Eu gostaria de um café preto, por favor."},
  {"w": "x", "m": "n", "en": "Good morning, Alexandre. I'm Ben.", "pt": "Bom dia, Alexandre. Eu sou o Ben."},
  {"w": "a", "m": "a", "en": "Why did you take my albums?", "pt": "Por que você pegou meus discos?"},
  {"w": "x", "m": "w", "en": "I saw the band's name on the case.", "pt": "Eu vi o nome da banda no case."},
  {"w": "a", "m": "s", "en": "Do you know Charlie Brown Jr.?", "pt": "Você conhece o Charlie Brown Jr.?"},
  {"w": "x", "m": "h", "en": "I lived in Santos when I was young.", "pt": "Eu morei em Santos quando era jovem."},
  {"w": "a", "m": "s", "en": "Did you see them play?", "pt": "Você viu eles tocarem?"},
  {"w": "x", "m": "h", "en": "Yes. In a small bar, before the first album.", "pt": "Sim. Num bar pequeno, antes do primeiro disco."}],
 quiz:[
  {"q": "Por que o Ben pegou o case?", "o": ["Ele viu o nome da banda", "Ele queria vender os discos", "Ele se enganou de mala"]},
  {"q": "Onde o Ben viu a banda tocar?", "o": ["Num bar pequeno", "Num estádio", "Na televisão"]}],
 speak:[
  {"w": "o", "them": "What would you like?", "pt": "Eu gostaria de um café preto, por favor.", "say": ["I'd like a black coffee, please.", "I would like black coffee, please.", "A black coffee, please."]},
  {"w": "x", "them": "Good morning. I'm Ben.", "pt": "Por que você pegou meus discos?", "say": ["Why did you take my albums?", "Why did you take my records?"]},
  {"w": "x", "them": "I saw the band's name.", "pt": "Você conhece a banda?", "say": ["Do you know the band?", "Do you know this band?"]},
  {"w": "x", "them": "I lived in Santos.", "pt": "Você viu eles tocarem?", "say": ["Did you see them play?", "Did you see them playing?", "Did you watch them play?"]},
  {"w": "x", "them": "I'm sorry. Here are your albums.", "pt": "Tudo bem. Obrigado.", "say": ["It's okay. Thank you.", "That's okay. Thank you.", "It's all right. Thank you.", "It's okay. Thanks."]}],
 band:[
  {"q": "Who played the guitar with Marcão?", "pt": "Quem tocava guitarra com o Marcão?", "o": ["Thiago Castanho", "Pelado", "Champignon", "Chorão"], "en": "The band started with two guitar players.", "note": "A banda começou com dois guitarristas."},
  {"q": "Which singer is on the song \"Não é Sério\"?", "pt": "Que cantora participa de \"Não é Sério\"?", "o": ["Negra Li", "Pitty", "Vanessa da Mata", "Rita Lee"], "en": "Negra Li sings on it with the band.", "note": "Negra Li canta nela com a banda."},
  {"q": "What was on the coconut stand?", "pt": "O que tinha na barraca de coco?", "o": ["A drawing of Charlie Brown", "A skateboard", "A guitar", "A Santos flag"], "en": "The drawing gave the band its name.", "note": "O desenho deu nome à banda."}],
 hook:"Ben devolve o case. Dentro, há uma coisa a mais: uma foto antiga de um show em Santos. Na plateia, bem na frente, está o pai do Alexandre."},

{title:"Skate and sea",pt:"Skate e mar",scene:"beach",
 cast:{"x": {"name": "Ben", "look": "ben", "voice": "bm_george"}, "o": {"name": "Maya", "look": "maya", "voice": "af_heart"}},
 recap:"Ben morou em Santos e viu a banda antes do primeiro disco. Agora ele mostra a praia ao Alexandre.",
 tip:"Em pergunta no passado, o **did** já marca o tempo e o verbo volta ao normal: When did it **open**?",
 words:[
  {"en": "the beach", "pt": "a praia"},
  {"en": "skating", "pt": "andar de skate"},
  {"en": "a skate park", "pt": "uma pista de skate"},
  {"en": "to open", "pt": "abrir"},
  {"en": "tonight", "pt": "hoje à noite"}],
 build:[
  {"pt": "Quando você chegou?", "say": ["When did you arrive?", "When did you get here?"]},
  {"pt": "O que você disse?", "say": ["What did you say?"]},
  {"pt": "Onde você comprou este disco?", "say": ["Where did you buy this album?", "Where did you buy this record?"]}],
 lines:[
  {"w": "a", "m": "h", "en": "This beach is like Santos!", "pt": "Esta praia parece Santos!"},
  {"w": "x", "m": "n", "en": "It is. And look, they are skating.", "pt": "Parece. E olhe, estão andando de skate."},
  {"w": "a", "m": "h", "en": "Chorão loved skating.", "pt": "O Chorão amava andar de skate."},
  {"w": "x", "m": "n", "en": "Did he have a skate park?", "pt": "Ele tinha uma pista de skate?"},
  {"w": "a", "m": "n", "en": "Yes. He opened one in Santos in 2005.", "pt": "Sim. Ele abriu uma em Santos em 2005."},
  {"w": "x", "m": "n", "en": "Is it still there?", "pt": "Ela ainda está lá?"},
  {"w": "a", "m": "h", "en": "No, but the city built a new one with his name.", "pt": "Não, mas a cidade fez uma nova com o nome dele."},
  {"w": "o", "m": "s", "en": "Alexandre! The show is tonight!", "pt": "Alexandre! O show é hoje à noite!"},
  {"w": "a", "m": "s", "en": "Tonight? In English?", "pt": "Hoje à noite? Em inglês?"}],
 quiz:[
  {"q": "O que o Chorão abriu em 2005?", "o": ["Uma pista de skate", "Um hotel", "Uma loja de discos"]},
  {"q": "Que surpresa a Maya traz?", "o": ["O show é hoje à noite", "O show foi cancelado", "Os discos sumiram de novo"]}],
 speak:[
  {"w": "x", "them": "What a beautiful beach!", "pt": "Parece a minha cidade.", "say": ["It's like my city.", "It looks like my city.", "It is like my city."]},
  {"w": "x", "them": "Look, they are skating.", "pt": "O vocalista amava andar de skate.", "say": ["The singer loved skating.", "The singer loved to skate.", "The singer loved skateboarding."]},
  {"w": "x", "them": "Did he have a skate park?", "pt": "Sim, ele abriu uma em Santos.", "say": ["Yes, he opened one in Santos.", "He opened one in Santos."]},
  {"w": "x", "them": "When did it open?", "pt": "Abriu em 2005.", "say": ["It opened in 2005.", "In 2005."]},
  {"w": "o", "them": "The show is tonight!", "pt": "Eu não estou pronto.", "say": ["I'm not ready.", "But I'm not ready."]}],
 band:[
  {"q": "Which video game has a Charlie Brown Jr. song?", "pt": "Que videogame tem uma música da banda?", "o": ["Tony Hawk's Pro Skater 1+2", "Guitar Hero", "FIFA 98", "Need for Speed"], "en": "The game came out in 2020.", "note": "O jogo saiu em 2020."},
  {"q": "Which song is in that game?", "pt": "Que música está nesse jogo?", "o": ["Confisco", "Te Levar", "Lugar ao Sol", "Papo Reto"], "en": "Skaters all over the world can hear it.", "note": "Skatistas do mundo todo podem ouvir."},
  {"q": "What was Chorão's favorite sport?", "pt": "Qual era o esporte favorito do Chorão?", "o": ["Skateboarding", "Surfing", "Football", "Boxing"], "en": "The new skate park in Santos has his name.", "note": "A pista nova de Santos tem o nome dele."}],
 hook:"Faltam duas horas. Alexandre conhece cada detalhe da banda, mas nunca falou inglês na frente de uma plateia. Nem contou isso para a Maya."},

{title:"My favorite band",pt:"Minha banda favorita",scene:"stage",
 cast:{"o": {"name": "Maya", "look": "maya", "voice": "af_heart"}, "x": {"name": "Pai do Alexandre", "look": "father", "voice": "am_fenrir"}},
 recap:"Chegou a hora: Alexandre vai contar no palco, em inglês, o que o Charlie Brown Jr. significa para ele.",
 tip:"**I've never** + verbo no particípio conta algo que você nunca fez: I've never spoken English on a stage.",
 words:[
  {"en": "ready", "pt": "pronto"},
  {"en": "nervous", "pt": "nervoso"},
  {"en": "the soundtrack", "pt": "a trilha sonora"},
  {"en": "hard times", "pt": "tempos difíceis"},
  {"en": "proud", "pt": "orgulhoso"}],
 build:[
  {"pt": "Eu nunca estive aqui.", "say": ["I've never been here.", "I've never been here before."]},
  {"pt": "Eu nunca ouvi esta música.", "say": ["I've never heard this song.", "I've never heard this song before.", "I've never listened to this song."]},
  {"pt": "Eu nunca vi este show.", "say": ["I've never seen this show.", "I've never watched this show."]}],
 lines:[
  {"w": "o", "m": "h", "en": "Five minutes! Are you ready?", "pt": "Cinco minutos! Está pronto?"},
  {"w": "a", "m": "w", "en": "I'm nervous. I've never spoken English on a stage.", "pt": "Estou nervoso. Nunca falei inglês num palco."},
  {"w": "o", "m": "n", "en": "Just tell them why you love the band.", "pt": "Só conte por que você ama a banda."},
  {"w": "a", "m": "n", "en": "Good evening! I'm from Brazil.", "pt": "Boa noite! Eu sou do Brasil."},
  {"w": "a", "m": "h", "en": "Charlie Brown Jr. is the soundtrack of my life.", "pt": "Charlie Brown Jr. é a trilha sonora da minha vida."},
  {"w": "a", "m": "n", "en": "Their songs helped me in hard times.", "pt": "As músicas deles me ajudaram em tempos difíceis."},
  {"w": "o", "m": "h", "en": "Listen to that! They love it!", "pt": "Escuta isso! Eles adoraram!"},
  {"w": "a", "m": "h", "en": "That was the best night of my life!", "pt": "Foi a melhor noite da minha vida!"},
  {"w": "x", "m": "h", "en": "Son, I'm so proud of you.", "pt": "Filho, estou muito orgulhoso de você."}],
 quiz:[
  {"q": "O que a Maya pede para ele contar?", "o": ["Por que ele ama a banda", "Como ele chegou ao hotel", "Quem levou os discos"]},
  {"q": "Quem liga no final?", "o": ["O pai", "O Ben", "A Rosa"]}],
 speak:[
  {"w": "o", "them": "Are you ready?", "pt": "Estou nervoso.", "say": ["I'm nervous.", "I'm a little nervous.", "I'm so nervous."]},
  {"w": "o", "them": "Where are you from?", "pt": "Eu sou do Brasil.", "say": ["I'm from Brazil."]},
  {"w": "o", "them": "Why do you love this band?", "pt": "As músicas deles me ajudaram em tempos difíceis.", "say": ["Their songs helped me in hard times.", "Their music helped me in hard times.", "Because their songs helped me in hard times."]},
  {"w": "o", "them": "What does the band mean to you?", "pt": "É a trilha sonora da minha vida.", "say": ["It's the soundtrack of my life.", "They're the soundtrack of my life.", "The soundtrack of my life."]},
  {"w": "o", "them": "How was your night?", "pt": "Foi a melhor noite da minha vida!", "say": ["That was the best night of my life!", "It was the best night of my life!", "The best night of my life!"]}],
 band:[
  {"q": "How many Latin Grammys did the band win?", "pt": "Quantos Grammys Latinos a banda ganhou?", "o": ["Two", "None", "One", "Five"], "en": "They won in 2005 and in 2010.", "note": "Eles ganharam em 2005 e em 2010."},
  {"q": "Which album won in 2005?", "pt": "Que disco ganhou em 2005?", "o": ["Tamo Aí na Atividade", "Bocas Ordinárias", "La Familia 013", "Preço Curto... Prazo Longo"], "en": "It was their first Latin Grammy.", "note": "Foi o primeiro Grammy Latino deles."},
  {"q": "Which song came out in 2010?", "pt": "Que música saiu como single em 2010?", "o": ["Só os Loucos Sabem", "Zóio de Lula", "O Coro Vai Comê!", "Te Levar"], "en": "It is on the album Camisa 10.", "note": "Ela está no disco Camisa 10."}],
 hook:"A plateia pede mais. Maya tem uma ideia: voltar com o Alexandre para Santos e contar a história do Charlie Brown Jr. disco por disco. Primeira parada: 1997. Fim da temporada 1."}
];
