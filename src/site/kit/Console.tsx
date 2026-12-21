import type { ElementType, ReactNode } from 'react';
import './kit.css';

export interface ConsoleProps {
	/** Optional title strip across the top of the panel (rendered as a heading at `level`). */
	title?: ReactNode;
	/** Heading level for the title; the project bar's h1 sits above, so 2 by default. */
	level?: 2 | 3;
	/** Something drawn on the right of the title strip, e.g. a pixel sprite or a SourceTag. */
	aside?: ReactNode;
	/** Corner screws; on by default. */
	screws?: boolean;
	/** Element to render; `section` by default. */
	as?: ElementType;
	className?: string;
	children: ReactNode;
}

/**
 * The station control panel every working screen sits in: paper-deep face, 2 px ink rule, hard shadow
 * and corner screws. Use one per screen and never nest them; group inside it with plain layout.
 */
export function Console({ title, level = 2, aside, screws = true, as: Tag = 'section', className = '', children }: ConsoleProps) {
	const Heading = `h${level}` as const;
	return (
		<Tag className={`ps-k-console ${className}`}>
			{screws && (
				<>
					<span className="ps-k-screw ps-k-screw--tl" aria-hidden="true" />
					<span className="ps-k-screw ps-k-screw--tr" aria-hidden="true" />
					<span className="ps-k-screw ps-k-screw--bl" aria-hidden="true" />
					<span className="ps-k-screw ps-k-screw--br" aria-hidden="true" />
				</>
			)}
			{(title || aside) && (
				<div className="ps-k-console__strip">
					{title && <Heading className="ps-k-console__title">{title}</Heading>}
					{aside && <div className="ps-k-console__aside">{aside}</div>}
				</div>
			)}
			{children}
		</Tag>
	);
}
