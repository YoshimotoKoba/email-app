export function extractName(
    email: string
  ): string {
  
    let localPart =
      email.split("@")[0];
  
    localPart =
      localPart.split(/[._-]/)[0];
  
    localPart =
      localPart.replace(/[0-9]/g, "");
  
    return (
      localPart.charAt(0).toUpperCase() +
      localPart.slice(1)
    );
  }