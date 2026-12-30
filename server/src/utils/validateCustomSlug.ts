export function validateCustomSlug(value: unknown): boolean{

    if(typeof value !== "string"){
        return false;
    }

    if(value.length < 1 || value.length > 8){
        return false;
    }

    if(/\s/.test(value)){
        return false;
    }

    return true;
}