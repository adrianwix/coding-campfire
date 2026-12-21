export function rot13(str: string): string { // LBH QVQ VG!

	let desCipher = "";
	for (let w = 0; w < str.length; w++) {

		let a = str.charCodeAt(w);
		let b = (90 - str.charCodeAt(w));

		if (a < 65 || a > 90) {

			desCipher += String.fromCharCode(a);

		} else if (b < 13) {

			let c = 13 - b;
			desCipher += String.fromCharCode(64 + c);

		} else {

			desCipher += String.fromCharCode(a + 13);

		}
	} //End of For Loop

	return desCipher;

}

// Change the inputs below to test
// rot13("SERR PBQR PNZC");