function abrirPopup(titulo, texto){

    document.getElementById("tituloPopup").innerHTML = titulo;
    document.getElementById("textoPopup").innerHTML = texto;

    document.getElementById("popup").style.display = "flex";
}

function fecharPopup(){

    document.getElementById("popup").style.display = "none";
}

window.onclick = function(event){

    let popup = document.getElementById("popup");

    if(event.target == popup){
        fecharPopup();
    }
}

window.abrirPopup = abrirPopup;
window.fecharPopup = fecharPopup;