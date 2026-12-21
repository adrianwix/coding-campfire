import { useT } from '../i18n';
import { kitMessages } from './i18n';
import './kit.css';

export type Source = 'live' | 'recorded' | 'own-key' | 'example';

/** Says where a result comes from, so nothing recorded passes for live. */
export function SourceTag({ source, children }: { source: Source; children?: React.ReactNode }) {
	const { t } = useT(kitMessages);
	return <span className={`ps-k-source ps-k-source--${source}`}>{children ?? t(`source.${source}`)}</span>;
}
