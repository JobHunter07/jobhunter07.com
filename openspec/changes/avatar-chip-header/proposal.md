# Avatar Chip Header (Root)
Brian QA Dec 24: signed-in Root header is a plain "Brian" box; Hunt shows avatar+name.
Root cause: site/sso.js render() never reads user_metadata avatar_url/picture.
Fix: Hunt chip — round photo (referrerpolicy=no-referrer, alt text), name, chevron+menu,
48px target; sage (#446B54) initials circle when no photo or on image error; never broken img.
No CSP on root blocks googleusercontent; gate asserts any future CSP allows it.
