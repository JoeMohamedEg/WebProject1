
let urlHost="https://6b10202bc997849d0c516d97.mockapi.io/products";
let allProducts=[];

let divProducts =document.getElementById("products");
let searchInput = document.getElementById("search");
let categorySelection =document.getElementById("category");
let sortSelection =document.getElementById("sort");

async function getProducts() {
    divProducts.innerHTML = "<p> Candle Shop Loading...</p>";
    let response = await fetch(urlHost);
    allProducts = await response.json();
   fillCategories();
   displayProducts(allProducts);
  
}
function displayProducts(list){
    divProducts.innerHTML ="";

    if(list.length ==0){
       divProducts.innerHTML="<p> There is no products</p>";
        return;
    }
    for(let i=0;i<list.length;i++){
        let pro = list[i];
        divProducts.innerHTML +=`
        <div class ="card">
        
            <img src="${pro.image}" alt ="${pro.name}">
            <h3>${pro.name}</h3>
        <p>${pro.price} EGP</p>
        <a href="product-details.html?id=${pro.id}">View details</a>
        </div> `;
    }
}
function searchProduct(list){
    let text = searchInput.value.toLowerCase();
    return list.filter(pro=> pro.name.toLowerCase().includes(text));

}
function filterProduct(list){
    let categoryy=categorySelection.value.toLowerCase();
    if( categoryy=="all"){
        return list;
    }
    return list.filter(pro=>pro.category.toLowerCase() === categoryy);

}
function sortProduct(list){
    let sortt =[...list];
    if(sortSelection.value=="low"){
        sortt.sort((x,y)=>x.price-y.price);

    }else if (sortSelection.value=="high"){
        sortt.sort((x,y)=>y.price-x.price);
    }
    return sortt
}
function updatePage(){
    let list = searchProduct(allProducts);
    list = filterProduct(list);
    list = sortProduct(list);
    displayProducts(list);
}
function fillCategories(){
    let categories =[];
    for ( let i=0; i<allProducts.length;i++){
        if(!categories.includes(allProducts[i].category)){
            categories.push(allProducts[i].category);
        }
    }
    for ( let i=0; i<categories.length;i++){
        categorySelection.innerHTML += `<option value="${categories[i]}">${categories[i]}</option>`;
    }
}
searchInput.addEventListener("input",updatePage);
categorySelection.addEventListener("change",updatePage);
sortSelection.addEventListener("change",updatePage);

getProducts();
