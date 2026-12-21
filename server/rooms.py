"""Optional two-player relay. Run behind a TLS reverse proxy for HTTPS clients."""
import asyncio
import json
import secrets
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed

waiting = {}
allowed = {"pick","nick","start","tick","input","next","pause","play"}
alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

async def relay(ws):
    path=ws.request.path
    if not path.startswith("/room/"):
        return await ws.close(1008)
    code=path[6:]
    partner=None
    try:
        if code=="new":
            if len(waiting)>=128:
                return await ws.close(1013)
            while True:
                code="".join(secrets.choice(alphabet) for _ in range(6))
                if code not in waiting:
                    break
            waiter=asyncio.get_running_loop().create_future()
            waiting[code]=(ws,waiter)
            await ws.send(json.dumps({"code":code}))
            closed=asyncio.create_task(ws.wait_closed())
            try:
                await asyncio.wait((waiter,closed),timeout=180,return_when=asyncio.FIRST_COMPLETED)
                if not waiter.done():
                    return
                partner=waiter.result()
            finally:
                closed.cancel()
                waiting.pop(code,None)
        else:
            if code not in waiting:
                return await ws.close(1008)
            partner,waiter=waiting.pop(code)
            waiter.set_result(ws)
        await ws.send('{"ready":1}')
        async for message in ws:
            if not isinstance(message,str):
                break
            data=json.loads(message)
            if not isinstance(data,dict) or not data.keys()<=allowed:
                break
            await partner.send(message)
    except (ConnectionClosed,ValueError):
        pass
    finally:
        if partner is not None:
            await partner.close()

async def main():
    async with serve(relay,"127.0.0.1",8765,max_size=4096,max_queue=12) as server:
        await server.serve_forever()

if __name__=="__main__":
    asyncio.run(main())
