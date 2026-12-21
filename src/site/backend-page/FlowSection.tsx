import { Suspense, lazy, type ComponentType } from 'react';
import type { FlowRequest, RequestFlowProps } from '../flow/types';

// The Request Flow is its own chunk, loaded once the page is on screen, so it never delays the console.
const modules = import.meta.glob<{ RequestFlow: ComponentType<RequestFlowProps> }>('../flow/RequestFlow.tsx');
const load = modules['../flow/RequestFlow.tsx'];
const RequestFlow = load ? lazy(() => load().then(m => ({ default: m.RequestFlow }))) : null;

/** "How this request travels": the shared Request Flow, pre-selected to this page's service. */
export function FlowSection({ service, request }: { service: string; request: FlowRequest }) {
	return (
		<section className="ps-be-section ps-be-flow" aria-labelledby="ps-be-flow-title">
			<h2 className="ps-be-section__title" id="ps-be-flow-title">
				How this request travels
			</h2>
			{RequestFlow ? (
				<Suspense fallback={<p className="ps-be-flow__wait">Laying the tracks…</p>}>
					<RequestFlow service={service} request={request} />
				</Suspense>
			) : (
				<p className="ps-be-flow__wait">
					<code>
						{request.method} {request.path}
					</code>
				</p>
			)}
		</section>
	);
}
