import type { Catalog } from '../i18n/messages';

/**
 * The thank-you note: the author's own story. Translations keep his voice and facts; nothing is added.
 * `<link>…</link>` marks the words that link off the site.
 */
const en = {
	title: 'A thank-you to freeCodeCamp',
	documentTitle: 'A thank-you to freeCodeCamp · Coding Campfire',
	leaves: '(leaves Coding Campfire)',
	start:
		'In 2018 I was 19 and wanted to learn how to build web applications. I lived in Venezuela, with power blackouts, unreliable water, painfully slow internet, and currency controls that made getting dollars nearly impossible. Paid courses were out of reach. <link>freeCodeCamp</link> was free, and it changed my life.',
	years:
		'Years later, after working as a software engineer at startups and now moving into machine learning engineering, I finally built something I’d wanted to make for a while: a small homage to the projects I built back then while learning. Every project here is one I made for my freeCodeCamp certifications. They still work, with a new coat of paint.',
	moon: 'If you’re young and thinking about engineering but scared by all the AI news, don’t let social media or the headlines decide for you. There are still thousands of things to build. We haven’t even settled the Moon yet.',
	computers:
		'Before electronic computers, NASA employed people whose job title was “computer” to work out trajectories by hand. When the machines arrived, Dorothy Vaughan taught herself FORTRAN and taught her team to program them. Today a GPU does more of those calculations in a second than they could in a lifetime, and we never stopped needing mathematicians and engineers. We just started asking them bigger questions.',
	sign: '— Adrian',
	donate: 'freeCodeCamp is a nonprofit, and if it helped you too, <link>consider supporting it</link>.',
} as const;

const es = {
	title: 'Un agradecimiento a freeCodeCamp',
	documentTitle: 'Un agradecimiento a freeCodeCamp · Coding Campfire',
	leaves: '(sale de Coding Campfire)',
	start:
		'En 2018 tenía 19 años y quería aprender a construir aplicaciones web. Vivía en Venezuela, con apagones, agua intermitente, un internet desesperadamente lento y un control cambiario que hacía casi imposible conseguir dólares. Los cursos pagados estaban fuera de mi alcance. <link>freeCodeCamp</link> era gratis, y me cambió la vida.',
	years:
		'Años después, tras trabajar como ingeniero de software en startups y ahora dando el paso hacia la ingeniería de machine learning, por fin hice algo que tenía tiempo queriendo hacer: un pequeño homenaje a los proyectos que construí en aquel entonces, mientras aprendía. Cada proyecto de aquí lo hice para mis certificaciones de freeCodeCamp. Todavía funcionan, con una nueva mano de pintura.',
	moon: 'Si eres joven y estás pensando en dedicarte a la ingeniería, pero te asustan todas las noticias sobre la IA, no dejes que las redes sociales ni los titulares decidan por ti. Todavía quedan miles de cosas por construir. Ni siquiera hemos colonizado la Luna.',
	computers:
		'Antes de las computadoras electrónicas, la NASA empleaba a personas cuyo cargo era “computadora” para calcular trayectorias a mano. Cuando llegaron las máquinas, Dorothy Vaughan aprendió FORTRAN por su cuenta y le enseñó a su equipo a programarlas. Hoy una GPU hace en un segundo más de esos cálculos que los que esas personas podían hacer en toda una vida, y nunca dejamos de necesitar matemáticos e ingenieros. Solo empezamos a hacerles preguntas más grandes.',
	sign: '— Adrian',
	donate: 'freeCodeCamp es una organización sin fines de lucro y, si a ti también te ayudó, <link>considera apoyarla</link>.',
} as const;

const de = {
	title: 'Ein Dankeschön an freeCodeCamp',
	documentTitle: 'Ein Dankeschön an freeCodeCamp · Coding Campfire',
	leaves: '(verlässt Coding Campfire)',
	start:
		'2018 war ich 19 und wollte lernen, wie man Webanwendungen baut. Ich lebte in Venezuela, mit Stromausfällen, unzuverlässiger Wasserversorgung, quälend langsamem Internet und Devisenkontrollen, die es fast unmöglich machten, an Dollar zu kommen. Bezahlte Kurse waren unerreichbar. <link>freeCodeCamp</link> war kostenlos, und es hat mein Leben verändert.',
	years:
		'Jahre später, nachdem ich als Softwareentwickler bei Start-ups gearbeitet habe und jetzt in Richtung Machine Learning Engineering gehe, habe ich endlich etwas gebaut, das ich schon länger machen wollte: eine kleine Hommage an die Projekte, die ich damals beim Lernen gebaut habe. Jedes Projekt hier habe ich für meine freeCodeCamp-Zertifikate gemacht. Sie funktionieren immer noch, mit frischem Anstrich.',
	moon: 'Wenn du jung bist und über einen Beruf in der Technik nachdenkst, aber all die KI-Nachrichten dir Angst machen, lass nicht Social Media oder die Schlagzeilen für dich entscheiden. Es gibt noch Tausende Dinge zu bauen. Wir haben noch nicht einmal den Mond besiedelt.',
	computers:
		'Bevor es elektronische Computer gab, beschäftigte die NASA Menschen mit der Berufsbezeichnung „Computer“, die Flugbahnen von Hand berechneten. Als die Maschinen kamen, brachte sich Dorothy Vaughan selbst FORTRAN bei und brachte ihrem Team bei, sie zu programmieren. Heute schafft eine GPU in einer Sekunde mehr dieser Berechnungen als diese Menschen in einem ganzen Leben, und wir haben nie aufgehört, Menschen aus Mathematik und Ingenieurwesen zu brauchen. Wir stellen ihnen nur größere Fragen.',
	sign: '— Adrian',
	donate: 'freeCodeCamp ist gemeinnützig. Wenn es dir auch geholfen hat, <link>überleg dir, es zu unterstützen</link>.',
} as const;

export const thankYouMessages = { en, es, de, same: ['sign'] } satisfies Catalog<typeof en>;
