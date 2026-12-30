export function validateExpiration(value: unknown): boolean{

    // The expiration value must be a string.
    if(typeof value !== "string"){
        return false;
    }

    // Parse the expiration string into a Date.
    const isvalidDate = new Date(value);
   
    // Reject values that do not represent a valid date.
    if(Number.isNaN(isvalidDate.getTime())){
        return false;
    }

    // Reject dates that are equal to or earlier than the current time.
    if (isvalidDate.getTime() <= Date.now()) {
        return false;
    }

    // The expiration timestamp is valid.
    return true;

}