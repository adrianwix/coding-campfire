import * as d3 from 'd3';
import 'd3-transition'; // side-effect import: adds selection.transition() (not retained by tree-shaking via the d3 namespace)

interface MonthlyVariance {
	year: number;
	month: number;
	variance: number;
}

interface GlobalTemperature {
	baseTemperature: number;
	monthlyVariance: MonthlyVariance[];
}

export function mount(root: HTMLElement): () => void {
	let cancelled = false;
	void (async function () {
	const url =
		"https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json";
	const loaded = await d3.json<GlobalTemperature>(url).catch(e => console.log(e));
	if (cancelled || !loaded) return;
	const { baseTemperature, monthlyVariance } = loaded;

	const margin = { top: 50, right: 50, bottom: 100, left: 60 };
	const innerWidth = window.innerWidth;
	const width = innerWidth - margin.left - margin.right;
	const height = 430 - margin.top - margin.bottom;
	const legendWidth = 500;
	const legendHeight = 30;
	const legendCellWidth = legendWidth / 11;

	const variances = monthlyVariance.map(x => baseTemperature + x.variance);
	const minTemp = d3.min(variances)!;
	const maxTemp = d3.max(variances)!;

	function getMonth(month: number): string {
		const date = new Date(0);
		date.setUTCMonth(month - 1);
		return d3.utcFormat("%B")(date);
	}

	//heading
	const heading = d3
		.select(root)
		.select("#chart")
		.append("div")
		.attr("class", "header");

	heading.attr(
		"style",
		`width:${width}px;margin-left:${margin.left}px`
	);

	heading
		.append("h1")
		.attr("id", "title")
		.text("Monthly Global Land-Surface Temperature");
	heading
		.append("h3")
		.attr("id", "description")
		.html(
			monthlyVariance[0].year +
				" - " +
				monthlyVariance[monthlyVariance.length - 1].year +
				": base temperature " +
				baseTemperature +
				" &#8451;"
		);

	// Create SVG
	const svg = d3
		.select(root)
		.select("#chart")
		.append("svg")
		.attr("width", width)
		.attr("height", height + margin.top + margin.bottom)
		.attr("transform", "translate(" + margin.left + "," + margin.top + ")");

	// X
	const xValue = (x: MonthlyVariance) => x.year;

	const xScale = d3
		.scaleBand<number>()
		.domain(monthlyVariance.map(x => xValue(x)))
		.rangeRound([0, width])
		.align(0.1);

	const xAxis = d3
		.axisBottom(xScale)
		.tickValues(xScale.domain().filter(year => year % 10 === 0))
		.tickFormat(year => {
			const date = new Date(0);
			date.setUTCFullYear(year);
			return d3.utcFormat("%Y")(date);
		});

	svg
		.append("g")
		.call(xAxis)
		.attr("id", "x-axis")
		.attr("transform", `translate(${margin.left} ,${height + margin.top})`);

	const yValue = (y: MonthlyVariance) => y.month;

	const yScale = d3
		.scaleBand<number>()
		.domain(monthlyVariance.map(x => yValue(x)))
		.rangeRound([0, height]);

	const yAxis = d3.axisLeft(yScale).tickFormat(month => getMonth(month));

	svg
		.append("g")
		.call(yAxis)
		.attr("id", "y-axis")
		.attr("transform", `translate(${margin.left} ,${margin.top})`);

	// Scale color
	const colorScale = d3
		.scaleLinear()
		.range([1, 0])
		.domain([minTemp, maxTemp]);

	// Add the tooltip area to the webpage
	const tooltip = d3
		.select(root)
		.append("div")
		.attr("class", "tooltip")
		.attr("id", "tooltip")
		.style("opacity", 0);

	// Rects
	svg
		.append("g")
		.classed("map", true)
		.attr("transform", "translate(" + margin.left + "," + margin.top + ")")
		.selectAll("rect")
		.data(monthlyVariance)
		.enter()
		.append("rect")
		.attr("class", "cell")
		.attr("data-month", d => d.month - 1)
		.attr("data-year", d => d.year)
		.attr("data-temp", d => baseTemperature + d.variance)
		.attr("x", d => xScale(d.year)!)
		.attr("y", d => yScale(d.month)!)
		.attr("width", xScale.bandwidth())
		.attr("height", yScale.bandwidth())
		.attr("fill", d => d3.interpolateRdYlBu(colorScale(baseTemperature + d.variance)))
		.on("mouseover", function (event: MouseEvent, d) {
			tooltip
				.transition()
				.duration(200)
				.style("display", "block")
				.style("opacity", 0.9);
			tooltip
				.html(
					`Temperature: ${Math.round((baseTemperature + d.variance) * 100) /
						100}<br/> Year: ${d.year}, Month: ${getMonth(d.month)}`
				)
				.style("left", event.pageX + 5 + "px")
				.style("top", event.pageY - 28 + "px")
				.attr("data-year", d.year);
		})
		.on("mouseout", function () {
			tooltip
				.transition()
				.duration(0)
				.style("display", "none")
				.style("opacity", 0);
		});

	// Max - Min temperature / 11 Colors
	const thresholdDomainFunc = (min: number, max: number, count: number) => {
		const array: number[] = [];
		const step = (max - min) / count;
		const base = min;
		for (let i = 0; i < count; i++) {
			array.push(base + i * step);
		}
		return array;
	};

	const thresholdDomain = thresholdDomainFunc(minTemp, maxTemp, 11);

	const thresholdRange = thresholdDomain.map(x =>
		d3.interpolateRdYlBu(colorScale(x))
	);

	const legendThreshold = d3
		.scaleThreshold<number, string>()
		.range(thresholdRange)
		.domain(thresholdDomain);

	const legendXScale = d3
		.scaleLinear()
		.domain([minTemp, maxTemp])
		.range([0, legendWidth]);

	const legendXAxis = d3
		.axisBottom(legendXScale)
		.tickValues(thresholdDomain)
		.tickFormat(d3.format(".1f"));

	const legendY = height + margin.bottom + margin.top - legendHeight * 2;
	// Legend Axis
	const legend = svg
		.append("g")
		.attr("class", "legend")
		.attr("id", "legend")
		.attr("transform", "translate(" + margin.left + "," + legendY + ")");

	legend
		.append("g")
		.selectAll("rect")
		.data(thresholdDomain)
		.enter()
		.append("rect")
		.style("fill", d => legendThreshold(d))
		.attr("x", (_d, i) => legendCellWidth * i)
		.attr("y", 0)
		.attr("width", legendCellWidth)
		.attr("height", legendHeight);

	legend
		.append("g")
		.attr("transform", "translate(" + 0 + "," + legendHeight + ")")
		.call(legendXAxis);
	})();

	return () => {
		cancelled = true;
		d3.select(root).selectAll("*").interrupt();
		root.replaceChildren();
	};
}
