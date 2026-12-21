import type { ReactNode } from 'react';
import type { HttpMethod } from '../kit';

/** A request a backend page made (or its example request before the first one), shown by the Request Flow. */
export interface FlowRequest {
	method: HttpMethod;
	/** The path as sent, query string included, e.g. `/api/shorturl/new` or `/api/stock-prices?stock=GOOG`. */
	path: string;
	/** Form or JSON body that was sent. */
	body?: Record<string, string | number | boolean | undefined>;
	/** Response status once answered. */
	status?: number;
	/** True for the service's example request shown before the visitor's first one (labeled "Example"). */
	example?: boolean;
}

/**
 * Props of the shared Request Flow (src/site/flow/RequestFlow.tsx):
 *   <RequestFlow service="url-shortener-microservice" request={lastRequest} />
 * `service` is the backend project's slug (one of the ten 05-apis / 06-security-qa slugs); the flow is
 * pre-selected to it and a Service select switches to any other backend's flow.
 */
export interface RequestFlowProps {
	service: string;
	request?: FlowRequest;
	/** Optional heading inside the panel (backend pages put "How this request travels" above it instead). */
	title?: ReactNode;
	/** Heading level of the title (the project bar's h1 sits above); 3 by default. */
	level?: 2 | 3;
}
