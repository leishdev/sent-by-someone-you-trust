#!/bin/sh
# Build and serve on our own port. Stops only the server this script started, never whatever else is on the port.
[ -f .next-pid ] && taskkill //PID "$(cat .next-pid)" //T //F >/dev/null 2>&1; rm -f .next-pid
if netstat -ano | grep -q ':4391 .*LISTENING'; then echo "Port 4391 is used by something else"; exit 1; fi
npx next build 2>&1 | grep -iE "error|✓ Comp|\.tsx?:"
node -e 'const c=require("child_process").spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","4391"],{detached:true,stdio:"ignore",windowsHide:true});require("fs").writeFileSync(".next-pid",String(c.pid));c.unref()'
for i in 1 2 3 4 5 6 7 8; do curl -s http://localhost:4391/ | grep -q "a concept" && echo ready && exit 0; sleep 1; done; echo "not ready"; exit 1
