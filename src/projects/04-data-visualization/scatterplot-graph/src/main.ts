// The following Scatterplot chart is inspired by http://bl.ocks.org/weiglemc/6185069
/**
 * @todo Avoid overlaping of Time axis
 */
import * as d3 from 'd3';
import 'd3-transition'; // side-effect import: adds selection.transition() (not retained by tree-shaking via the d3 namespace)

interface RawCyclist {
	Time: string;
	Place: number;
	Seconds: number;
	Name: string;
	Year: number;
	Nationality: string;
	Doping: string;
	URL: string;
}

interface Cyclist extends Omit<RawCyclist, 'Time'> {
	Time: Date;
}

const url = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json";

const margin = { top: 50, right: 20, bottom: 30, left: 40 },
	width = 960 - margin.left - margin.right,
	height = 500 - margin.top - margin.bottom;

/*
 * value accessor - returns the value to encode for a given data object.
 * scale - maps value to a visual display encoding, such as a pixel position.
 * map function - maps from data value to display value
 * axis - sets up axis
 */

// setup x
// format() https://github.com/d3/d3-format/blob/master/README.md#format
const xValue = (d: Cyclist) => d.Year, // data -> value
	xScale = d3.scaleLinear().range([0, width]), // value -> display
	xMap = (d: Cyclist) => xScale(xValue(d)), // data -> display
	xAxis = d3.axisBottom(xScale).tickFormat(d3.format("d"));

// setup y
// timeFormat() https://github.com/d3/d3-time-format/blob/master/README.md#d3-time-format
const yValue = (d: Cyclist) => d.Time, // data -> value
	yScale = d3.scaleTime().range([height, 0]), // value -> display
	yMap = (d: Cyclist) => yScale(yValue(d)), // data -> display
	timeFormat = d3.timeFormat("%M:%S"),
	yAxis = d3.axisLeft(yScale).tickFormat(d => timeFormat(d as Date));

// Setup color
const color = d3.scaleOrdinal<string>(d3.schemeCategory10),
	cValue = (d: Cyclist) => {
		if (d.Doping) {
			return "Riders with doping allegations";
		} else {
			return "No doping allegations";
		}
	};

export function mount(root: HTMLElement): () => void {
let cancelled = false;
// add the graph canvas to the body of the webpage
const svg = d3.select(root).select("#scatterplot").append("svg")
	.attr("width", width + margin.left + margin.right)
	.attr("height", height + margin.top + margin.bottom)
	.append("g")
	.attr("transform", "translate(" + margin.left + "," + margin.top + ")");

// add the tooltip area to the webpage
const tooltip = d3.select(root).select("#scatterplot").append("div")
	.attr("class", "tooltip")
	.attr("id", "tooltip")
	.style("opacity", 0);

// load data
d3.json<RawCyclist[]>(url).then(function (raw) {
	if (cancelled || !raw) return;
	// change string (from JSON) into Date format
	const data: Cyclist[] = raw.map(d => {
		const parsedTime = d.Time.split(':');
		return {
			...d,
			Time: new Date(Date.UTC(1970, 0, 1, 0, +parsedTime[0], +parsedTime[1])),
		};
	});

	// don't want dots overlapping axis, so add in buffer to data domain
	xScale.domain([d3.min(data, xValue)! - 1, d3.max(data, xValue)!]);
	yScale.domain([d3.min(data, yValue)!, d3.max(data, yValue)!]);

	// x-axis
	svg.append("g")
		.attr("class", "x axis")
		.attr("id", "x-axis")
		.attr("transform", `translate(0, ${height})`)
		.call(xAxis)
		.append("text")
		.attr("class", "label")
		.attr("x", width)
		.attr("y", -6)
		.style("text-anchor", "end")
		.text("Year");

	// y-axis
	svg.append("g")
		.attr("class", "y axis")
		.attr("id", "y-axis")
		.call(yAxis)
		.append("text")
		.attr("class", "label")
		.attr("transform", "rotate(-90)")
		.attr("y", 6)
		.attr("dy", ".71em")
		.style("text-anchor", "end")
		.text("Time");

	// draw dots
	svg.selectAll<SVGCircleElement, Cyclist>(".dot")
		.data(data)
		.enter().append("circle")
		.attr("class", "dot")
		.attr("r", 4)
		.attr("cx", xMap)
		.attr("cy", yMap)
		.attr("data-xvalue", xValue)
		.attr("data-yvalue", d => String(yValue(d)))
		.style("fill", d => color(cValue(d)))
		.on("mouseover", function (event: MouseEvent, d) {
			console.log(d);
			console.log(event.pageX, event.pageY);
			tooltip.transition()
				.duration(200)
				.style("opacity", .9);
			tooltip.html(d.Name + "<br/> Year: " + d.Year + ", Time: " + timeFormat(d.Time))
				.style("left", (event.pageX + 5) + "px")
				.style("top", (event.pageY - 28) + "px")
				.attr("data-year", d.Year);
		})
		.on("mouseout", function () {
			tooltip.transition()
				.duration(500)
				.style("opacity", 0);
		});

	// draw legend
	const legend = svg.selectAll(".legend")
		.data(color.domain())
		.enter().append("g")
		.attr("class", "legend")
		.attr("id", "legend")
		.attr("transform", (_d, i) => "translate(0," + i * 20 + ")");

	// draw legend colored rectangles
	legend.append("rect")
		.attr("x", width - 18)
		.attr("width", 18)
		.attr("height", 18)
		.style("fill", d => color(d));

	// draw legend text
	legend.append("text")
		.attr("x", width - 24)
		.attr("y", 9)
		.attr("dy", ".35em")
		.style("text-anchor", "end")
		.text(d => d);

	// Title
	svg.append("text")
		.text("Doping in Professional Bicycle Racing")
		.style("text-anchor", "middle")
		.attr("x", width / 2)
		.attr("y", -10)
		.attr("id", "title");
});

return () => {
	cancelled = true;
	d3.select(root).selectAll("*").interrupt();
	root.replaceChildren();
};
}
