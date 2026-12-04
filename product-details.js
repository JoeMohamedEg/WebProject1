let url="https://6b10202bc997849d0c516d97.mockapi.io/products";
let divDetails = document.getElementById("details");



 async function showProductDetail(){
    divDetails.innerHTML = "<p>Loading...</p>";
   
    
   let parameters = new URLSearchParams(window.location.search);
   let id = parameters.get("id");
   let response = await fetch(url + "/" + id);

  if (!response.ok) {
    divDetails.innerHTML = "<p>Product not found</p>";
    return;
 }
 let pro = await response.json();
  divDetails.innerHTML = `
    <div class="details-box">
      <img src="${pro.image}" alt="${pro.name}">
      <div>
        <h1>${pro.name}</h1>
        <p>${pro.category}</p>
        <p>${pro.description}</p>
        <p>Size: ${pro.size}</p>
        <p>Burn time: ${pro.burnTime}</p>
        <h2>${pro.price} EGP</h2>
      </div>
    </div>
  `;

 
}

showProductDetail();

