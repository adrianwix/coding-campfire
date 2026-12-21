import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import './kit.css';

export interface FieldControlProps {
	id: string;
	'aria-describedby'?: string;
	'aria-invalid'?: true;
}

export interface FieldProps {
	label: ReactNode;
	/** Short help under the label, e.g. "Whole numbers from 1 to 3999". */
	hint?: ReactNode;
	/** Error text; when present the control is marked invalid and the text is announced with it. */
	error?: ReactNode;
	/** Keep an existing id (freeCodeCamp test ids such as `convertField`); generated otherwise. */
	id?: string;
	className?: string;
	/** Renders the control with the ids and ARIA wiring it needs. */
	children: (control: FieldControlProps) => ReactNode;
}

/**
 * A labeled control with hint and error wired to `aria-describedby` and `aria-invalid`.
 *
 *   <Field label="Number" hint="1 to 3999" error={err} id="number">
 *     {p => <TextInput {...p} value={v} onChange={…} inputMode="numeric" />}
 *   </Field>
 */
export function Field({ label, hint, error, id, className = '', children }: FieldProps) {
	const auto = useId();
	const controlId = id ?? `f${auto.replace(/:/g, '')}`;
	const hintId = hint ? `${controlId}-hint` : undefined;
	const errorId = error ? `${controlId}-error` : undefined;
	const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
	return (
		<div className={`ps-k-field ${error ? 'is-invalid' : ''} ${className}`}>
			<label className="ps-k-field__label" htmlFor={controlId}>
				{label}
			</label>
			{hint && (
				<p className="ps-k-field__hint" id={hintId}>
					{hint}
				</p>
			)}
			{children({ id: controlId, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
			{error && (
				<p className="ps-k-field__error" id={errorId}>
					<span aria-hidden="true" className="ps-k-field__error-mark" />
					{error}
				</p>
			)}
		</div>
	);
}

/** Single-line input with the ink rule and yellow focus face. Pass `mono` for codes, numbers and URLs. */
export function TextInput({ mono, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & { mono?: boolean }) {
	return <input className={`ps-k-input ${mono ? 'ps-k-input--mono' : ''} ${className}`} {...props} />;
}

export function TextArea({ mono, className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean }) {
	return <textarea className={`ps-k-input ps-k-textarea ${mono ? 'ps-k-input--mono' : ''} ${className}`} {...props} />;
}

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
	return <select className={`ps-k-input ps-k-select ${className}`} {...props} />;
}
