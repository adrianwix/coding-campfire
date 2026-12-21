import { Component, Suspense, lazy, type ComponentType, type ReactNode } from 'react';
import type { FlowRequest, RequestFlowProps } from '../flow/types';

// The Request Flow is its own chunk, loaded once the page is on screen, so it never delays the console.
const modules = import.meta.glob<{ RequestFlow: ComponentType<RequestFlowProps> }>('../flow/RequestFlow.tsx');
const load = modules['../flow/RequestFlow.tsx'];
const RequestFlow = load ? lazy(() => load().then(m => ({ default: m.RequestFlow }))) : null;

/** If the diagram can't load (offline, a stale deploy), the page keeps working and shows the route as text. */
class FlowBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	render() {
		return this.state.failed ? this.props.fallback : this.props.children;
	}
}

/** "How this request travels": the shared Request Flow, pre-selected to this page's service. */
export function FlowSection({ service, request }: { service: string; request: FlowRequest }) {
	const summary = (
		<p className="ps-be-flow__wait">
			The diagram couldn’t load. This request goes{' '}
			<code>
				{request.method} {request.path}
			</code>{' '}
			from the page to the service worker, which runs the route’s handler and sends the response back.
		</p>
	);
	return (
		<section className="ps-be-section ps-be-flow" aria-labelledby="ps-be-flow-title">
			<h2 className="ps-be-section__title" id="ps-be-flow-title">
				How this request travels
			</h2>
			{RequestFlow ? (
				<FlowBoundary fallback={summary}>
					<Suspense fallback={<p className="ps-be-flow__wait">Laying the tracks…</p>}>
						<RequestFlow service={service} request={request} />
					</Suspense>
				</FlowBoundary>
			) : (
				summary
			)}
		</section>
	);
}
