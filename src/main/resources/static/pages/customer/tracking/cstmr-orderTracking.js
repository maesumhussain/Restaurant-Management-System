/**
 * function move_bar so that the bar can move along depending on the stages.
 * The edit order button will be hidden after the order is confirmed.
 */
function move_bar(stageOfBar) {
    let bar = document.getElementById("moving_bar");
	let paymentPage = document.querySelector(".paymentPage");
	
	if (stageOfBar === 3 ){
		paymentPage.style.display = "block";
	} else {
		paymentPage.style.display = "none";
	}
	
	let bar_movement = ["10%", "37%", "65%", "100%"];
	bar.style.width = bar_movement[stageOfBar - 1];

}
