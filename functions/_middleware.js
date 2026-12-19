// www.jobhunter07.com -> jobhunter07.com (301, path + query preserved).
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "www.jobhunter07.com") {
    url.hostname = "jobhunter07.com";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
