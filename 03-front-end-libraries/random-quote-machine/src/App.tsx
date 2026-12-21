import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTwitterSquare } from '@fortawesome/free-brands-svg-icons'
import type { Quote, QuotesResponse } from './types';
import 'bootstrap/dist/css/bootstrap.min.css'
import './App.sass';

const QUOTES_URL = "https://gist.githubusercontent.com/camperbot/5a022b72e96c4c9585c32bf6a75f62d9/raw/e3c6895ce42069f0ee7e991229064f167fe8ccdc/quotes.json";

/**
 * @description Pick a random quote, avoiding the current one when possible
 */
function pickRandom(quotes: Quote[], current: Quote | null): Quote | null {
	const candidates = quotes.length > 1 ? quotes.filter(q => q !== current) : quotes;
	return candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : null;
}

/**
 * @description Construct the url to tweet the Quote
 */
function getTwitterUrl(quote: Quote | null): string {
	if (!quote) return '';
	return `https://twitter.com/intent/tweet?text=${encodeURIComponent(`"${quote.quote}" ${quote.author}`)}`;
}

const App: React.FC = () => {
	const [quotes, setQuotes] = useState<Quote[]>([]);
	const [quote, setQuote] = useState<Quote | null>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		fetch(QUOTES_URL, { signal: controller.signal })
			.then(res => {
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				return res.json() as Promise<QuotesResponse>;
			})
			.then(data => {
				setQuotes(data.quotes);
				setQuote(pickRandom(data.quotes, null));
			})
			.catch(err => {
				if (err.name !== 'AbortError') setError('Could not load quotes. Please try again later.');
			});
		return () => controller.abort();
	}, [])

	return (
		<div className="container">
			<div className="row">
				<div id="quote-box" className="col-md-6 mx-auto box">

					{error && <p id="error">{error}</p>}

					<h3 id="author">{quote?.author}</h3>

					<p id="text">{quote?.quote}</p>

					<a id="tweet-quote"
						className="twitter-share-button"
						href={getTwitterUrl(quote)}
						target="_blank"
						rel="noopener noreferrer">
						<FontAwesomeIcon icon={faTwitterSquare} />
					</a>

					<button id="new-quote" className="btn" onClick={() => setQuote(pickRandom(quotes, quote))}> New Quote</button>
				</div>
			</div>
		</div >
	);
}

export default App;
