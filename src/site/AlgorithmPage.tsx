import type { ReactNode } from 'react';
import { Console, SourceTag } from './kit';
import { Sprite } from './art/Sprite';
import { icons } from './art/icons';
import { stopBySlug } from './catalog';
import { useT } from './i18n';
import { algorithmMessages } from './algorithm/i18n';
import './algorithm/algorithm.css';

const repo = 'https://github.com/adrianwix/coding-campfire/tree/main/';

export interface AlgorithmPageProps {
	slug: string;
	/** The station object the screen is built as, on the console's title strip, e.g. "The waiting-room mirror". */
	object: string;
	/** The function as freeCodeCamp names it, e.g. `palindrome(str)`. */
	signature: string;
	/** Three plain sentences on how it works. */
	about: ReactNode;
	/** Usually `<ExampleChips>` with the freeCodeCamp test inputs. */
	examples?: ReactNode;
	className?: string;
	/** The console body: a `.ps-algo__work` column and a `.ps-algo__result` column. */
	children: ReactNode;
}

/**
 * The algorithm template (01–05): a console with the input column left and the result right, the
 * project's ticket icon on the title strip; below it the signature, how it works, examples and the code.
 * The function runs in the page on what you type.
 */
export function AlgorithmPage({ slug, object, signature, about, examples, className = '', children }: AlgorithmPageProps) {
	const stop = stopBySlug.get(slug);
	const icon = icons[slug];
	const { t } = useT(algorithmMessages);
	return (
		<div className={`ps-algo ${className}`}>
			<Console
				title={object}
				aside={
					<>
						<SourceTag source="live" />
						{icon && <Sprite art={icon} scale={6} className="ps-algo__icon" />}
					</>
				}
			>
				<div className="ps-algo__grid">{children}</div>
			</Console>
			<section className="ps-algo__notes" aria-labelledby={`${slug}-how`}>
				<h2 className="ps-algo__heading" id={`${slug}-how`}>
					{t('how')}
				</h2>
				<p className="ps-algo__sig">
					<code>{signature}</code>
				</p>
				<div className="ps-algo__about">{about}</div>
				{examples && <div className="ps-algo__examples">{examples}</div>}
				{stop && (
					<p className="ps-algo__source">
						<a href={`${repo}${stop.project.dir}`}>{t('source')}</a>
					</p>
				)}
			</section>
		</div>
	);
}
