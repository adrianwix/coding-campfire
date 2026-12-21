import * as d3 from 'd3';
import 'd3-transition'; // side-effect import: adds selection.transition() (not retained by tree-shaking via the d3 namespace)
import * as topojson from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

interface Education {
	fips: number;
	state: string;
	area_name: string;
	bachelorsOrHigher: number;
}

type UsTopology = Topology<{
	counties: GeometryCollection;
	states: GeometryCollection;
	nation: GeometryCollection;
}>;

export function mount(root: HTMLElement): () => void {
	let cancelled = false;
	void (async function () {
	const margin = { top: 50, right: 50, bottom: 100, left: 60 };
	const innerWidth = window.innerWidth;
	const width = innerWidth - margin.left - margin.right;
	const height = Math.round(innerWidth / 1.9);
	const legendWidth = 600;
	const legendHeight = 10;
	const legendCellWidth = legendWidth / 9;

	const svg = d3
		.select(root)
		.select("#chart")
		.append("svg")
		.attr("width", width)
		.attr("height", height)
		.attr("transform", "translate(" + margin.left + "," + margin.top + ")");

	// Define the div for the tooltip
	const tooltip = d3
		.select(root)
		.select("#main")
		.append("div")
		.attr("class", "tooltip")
		.attr("id", "tooltip")
		.style("opacity", 0);

	const path = d3.geoPath();

	const COUNTY_FILE =
		"https://raw.githubusercontent.com/no-stack-dub-sack/testable-projects-fcc/master/src/data/choropleth_map/counties.json";
	const EDUCATION_FILE =
		"https://raw.githubusercontent.com/no-stack-dub-sack/testable-projects-fcc/master/src/data/choropleth_map/for_user_education.json";

	const us = await d3.json<UsTopology>(COUNTY_FILE).catch(e => console.log(e));
	const education = await d3.json<Education[]>(EDUCATION_FILE).catch(e => console.log(e));
	if (cancelled || !us || !education) return;

	const bachelorsOrHigher = education.map(obj => obj.bachelorsOrHigher);
	const minBachelorOrHigher = d3.min(bachelorsOrHigher)!;
	const maxBachelorOrHigher = d3.max(bachelorsOrHigher)!;

	const thresholdDomain = d3.range(
		minBachelorOrHigher,
		maxBachelorOrHigher,
		(maxBachelorOrHigher - minBachelorOrHigher) / 9
	);
	const color = d3
		.scaleThreshold<number, string>()
		.domain(thresholdDomain)
		.range(d3.schemeBlues[9]);

	console.log(us);
	console.group("Bachelor");
	console.log("Min: " + d3.min(bachelorsOrHigher));
	console.log("Max: " + d3.max(bachelorsOrHigher));
	console.log(bachelorsOrHigher);
	console.groupEnd();

	// Scale for x axis of the legend
	const legendXScale = d3
		.scaleLinear()
		.domain([minBachelorOrHigher, maxBachelorOrHigher])
		.range([0, legendWidth]);

	// Legend x axis function
	const legendXAxis = d3
		.axisBottom(legendXScale)
		.tickValues(thresholdDomain)
		.tickFormat(d3.format(".1f"));

	// Append g to svg to create legend
	const legend = svg
		.append("g")
		.attr("class", "legend")
		.attr("id", "legend")
		.attr("transform", "translate(" + margin.left + "," + 0 + ")");

	/**
	 *	Apend rects to g#legend for each step
	 *  Calculate color with the color threshold
	 */
	legend
		.append("g")
		.selectAll("rect")
		.data(thresholdDomain)
		.enter()
		.append("rect")
		.style("fill", d => color(d))
		.attr("x", (_d, i) => legendCellWidth * i)
		.attr("y", 0)
		.attr("width", legendCellWidth)
		.attr("height", legendHeight);

	legend
		.append("g")
		.attr("transform", "translate(" + 0 + "," + legendHeight + ")")
		.call(legendXAxis);

	/**
	 * Country Map
	 */
	svg
		.append("g")
		.attr("class", "counties")
		.selectAll("path")
		.data(topojson.feature(us, us.objects.counties).features)
		.enter()
		.append("path")
		.attr("class", "county")
		.attr("data-fips", d => d.id as string | number)
		.attr("data-education", d => {
			const result = education.filter(obj => obj.fips == d.id);
			if (result[0]) {
				return result[0].bachelorsOrHigher;
			}
			//could not find a matching fips id in the data
			console.log("could find data for: ", d.id);
			return 0;
		})
		.attr("fill", d => {
			const result = education.filter(obj => obj.fips == d.id);
			if (result[0]) {
				return color(result[0].bachelorsOrHigher);
			}
			return color(0);
		})
		.attr("d", path)
		.attr("transform", `translate(${0}, ${margin.top})`)
		.on("mouseover", function (event: MouseEvent, d) {
			console.log(d);
			const result = education.filter(obj => obj.fips == d.id);

			tooltip
				.transition()
				.duration(200)
				.style("display", "block")
				.style("opacity", 0.9);
			tooltip
				.html(
					`Area: ${result[0].area_name}<br/> State: ${result[0].state}<br/> 
					People with bachelor or higher education: ${result[0].bachelorsOrHigher}%`
				)
				.style("left", event.pageX + 5 + "px")
				.style("top", event.pageY - 28 + "px")
				.attr("data-education", result[0] ? result[0].bachelorsOrHigher : 0);
		})
		.on("mouseout", function () {
			tooltip
				.transition()
				.duration(0)
				.style("display", "none")
				.style("opacity", 0);
		});

	svg
		.append("path")
		.datum(topojson.mesh(us, us.objects.states, (a, b) => a !== b))
		.attr("class", "states")
		.attr("d", path);
	})();

	return () => {
		cancelled = true;
		d3.select(root).selectAll("*").interrupt();
		root.replaceChildren();
	};
}
