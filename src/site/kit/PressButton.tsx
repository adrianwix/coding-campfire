import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './kit.css';

export interface PressButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	/** primary: signal orange, the one main action; secondary: paper; quiet: no shadow, for minor actions. */
	variant?: 'primary' | 'secondary' | 'quiet';
	/** Working: keeps the label, adds stepped dots, sets aria-busy and ignores clicks. */
	busy?: boolean;
	/** Optional leading sprite or icon (decorative). */
	icon?: ReactNode;
}

/** A pressable station button: 2 px ink rule, 4 px hard shadow, presses 4 px on activation. */
export function PressButton({ variant = 'secondary', busy = false, icon, className = '', children, onClick, type = 'button', ...props }: PressButtonProps) {
	return (
		<button
			type={type}
			className={`ps-k-button ps-k-button--${variant} ${className}`}
			aria-busy={busy || undefined}
			aria-disabled={busy || props.disabled || undefined}
			onClick={busy ? e => e.preventDefault() : onClick}
			{...props}
		>
			{icon && (
				<span className="ps-k-button__icon" aria-hidden="true">
					{icon}
				</span>
			)}
			<span>{children}</span>
			{busy && <span className="ps-k-dots" aria-hidden="true" />}
		</button>
	);
}
