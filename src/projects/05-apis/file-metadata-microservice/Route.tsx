import { useRef, useState, type DragEvent } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { PressButton, RequestTicket } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import { useT } from '../../../site/i18n';
import { messages } from './i18n';
import './src/ui/file-metadata.css';

const SLUG = 'file-metadata-microservice';
const EXAMPLE = { method: 'POST' as const, path: '/api/fileanalyse', body: { upfile: 'photo.jpg (multipart file)' } };

interface Meta {
	name: string;
	type: string;
	size: number;
}

function humanSize(bytes: number, number: (n: number, o?: Intl.NumberFormatOptions) => string): string {
	const units = ['KB', 'MB', 'GB'];
	let value = bytes / 1024;
	let i = 0;
	while (value >= 1024 && i < units.length - 1) {
		value /= 1024;
		i++;
	}
	return `${number(value, { minimumFractionDigits: value < 10 ? 1 : 0, maximumFractionDigits: value < 10 ? 1 : 0 })} ${units[i]}`;
}

/** 20 File Metadata Microservice: the left-luggage counter. */
export default function FileMetadata() {
	const { last, call } = useApi(SLUG);
	const input = useRef<HTMLInputElement>(null);
	const [file, setFile] = useState<File | null>(null);
	const [over, setOver] = useState(false);
	const [meta, setMeta] = useState<Meta>();
	const [drops, setDrops] = useState(0);
	const { play } = useSound();
	const { t, format } = useT(messages);

	const pick = (f: File | null) => {
		setFile(f);
	};

	const onDrop = (e: DragEvent) => {
		e.preventDefault();
		setOver(false);
		const f = e.dataTransfer.files?.[0];
		if (!f || !input.current) return;
		// Put the dropped file into the real input, so the form sends exactly what a pick would.
		const dt = new DataTransfer();
		dt.items.add(f);
		input.current.files = dt.files;
		pick(f);
	};

	const checkIn = async (form: HTMLFormElement) => {
		if (!file) return;
		const res = await call<Meta>('POST', '/api/fileanalyse', {
			form: new FormData(form),
			shown: { upfile: `${file.name} (multipart file)` },
		});
		if (res.ok) {
			setMeta(res.body);
			setDrops(n => n + 1);
			play('stamp');
		}
	};

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle={t('counter')}
			flow={last ? { method: last.method, path: last.path, body: last.body, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{
					method: 'POST',
					path: '/api/fileanalyse',
					does: t('does'),
					example: 'upfile=@photo.jpg',
				},
			]}
			work={
				<form
					id="upload-form"
					className="ps-be-form"
					encType="multipart/form-data"
					onSubmit={e => {
						e.preventDefault();
						void checkIn(e.currentTarget);
					}}
				>
					<label
						className="fm-counter"
						data-over={over || undefined}
						onDragOver={e => {
							e.preventDefault();
							setOver(true);
						}}
						onDragLeave={() => setOver(false)}
						onDrop={onDrop}
					>
						<span className="fm-counter__hatch" aria-hidden="true">
							<span className="fm-counter__sign">{t('counter')}</span>
						</span>
						<span className="fm-counter__text">
							<strong>{t('drop.strong')}</strong>
							{t('drop.rest')}
						</span>
						<input
							ref={input}
							id="inputfield"
							type="file"
							name="upfile"
							className="fm-counter__input"
							onChange={e => pick(e.target.files?.[0] ?? null)}
						/>
						<span className="fm-counter__chosen" aria-live="polite">
							{file ? t('chosen', { name: file.name }) : t('none')}
						</span>
					</label>
					<div className="ps-be-form__row">
						<PressButton id="button" type="submit" variant="primary" disabled={!file} busy={last?.pending}>
							{t('submit')}
						</PressButton>
						{!file && <span className="fm-hint">{t('first')}</span>}
					</div>
					<p className="ps-be-note">
						{t('note')}
					</p>
				</form>
			}
			result={
				<>
					<div className="fm-shelf">
						{meta ? (
							<article key={drops} className="fm-tag" id="output" aria-label={t('tag.label')}>
								<span className="fm-tag__hole" aria-hidden="true" />
								<dl>
									<div>
										<dt>{t('tag.name')}</dt>
										<dd>{meta.name}</dd>
									</div>
									<div>
										<dt>{t('tag.type')}</dt>
										<dd>{meta.type || t('tag.unknown')}</dd>
									</div>
									<div>
										<dt>{t('tag.size')}</dt>
										<dd>
											{t('bytes', { count: meta.size })}
											{meta.size >= 1024 && <span className="fm-tag__human"> ({humanSize(meta.size, format.number)})</span>}
										</dd>
									</div>
								</dl>
							</article>
						) : (
							<p className="fm-shelf__empty" id="output">
								{t('tag.empty')}
							</p>
						)}
					</div>
					<RequestTicket {...ticketProps(last, EXAMPLE)} />
				</>
			}
		/>
	);
}
