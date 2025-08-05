import multer from "multer";

//stockage en mémoire ram des fichiers . pourquoi? pour l'accès au buffer binaire du fichier qu'on envoie directement à cloudinary
const storage=multer.memoryStorage();

//fileFilter: filtrage du type de fichier

const fileFilter=(req,file,cb)=>{
    if(file.mimetype.startsWith('image/')){
        // null:Ok, true:on accepte le fichier
        cb(null,true);
    }else{
        //on crée une nouvelle erreur et rejette le fichier
        cb(new Error('Seulement les images sont autorisées'),false);
    }
};

export const upload=multer({
    storage,
    fileFilter,
    limits:{fileSize:5*1024*1024},
})