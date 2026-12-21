import type { ReactNode } from 'react';
import { Sprite } from '../art/Sprite';
import { icons } from '../art/icons';
import { useT } from '../i18n';
import { dataViewMessages } from './i18n';

export interface Source {
	label: string;
	href: string;
}

/**
 * The card every Coding Campfire chart sits in: the ticket's pixel icon as a stamp beside the chart's own
 * title (`id="title"`, freeCodeCamp's) and description (`id="description"`), then the plot (children),
 * then units and sources. Scenery stays in the header; nothing decorative enters the plot.
 *
 *   <DataViewFrame icon="bar-chart" title="United States GDP" description="…" sources={[…]}>
 *     <ChartHost … />
 *   </DataViewFrame>
 */
export function DataViewFrame({
	icon,
	title,
	description,
	sources,
	note,
	children,
}: {
	/** Project slug whose ticket icon stamps the card. */
	icon: string;
	title: string;
	description: ReactNode;
	sources: Source[];
	note?: ReactNode;
	children: ReactNode;
}) {
	const { t } = useT(dataViewMessages);
	return (
		<main className="dv-page">
			<section className="dv" aria-labelledby="title">
				<header className="dv-head">
					<span className="dv-stamp" aria-hidden="true">
						<Sprite art={icons[icon]} scale={3} />
					</span>
					<div className="dv-head__text">
						<h2 id="title" className="dv-title">
							{title}
						</h2>
						<p id="description" className="dv-description">
							{description}
						</p>
					</div>
				</header>
				{children}
				<footer className="dv-foot">
					{note && <p className="dv-note">{note}</p>}
					<p className="dv-sources">
						{t('source')}{' '}
						{sources.map((s, i) => (
							<span key={s.href}>
								{i > 0 && ' · '}
								<a href={s.href} rel="noreferrer">
									{s.label}
								</a>
							</span>
						))}
					</p>
				</footer>
			</section>
		</main>
	);
}
