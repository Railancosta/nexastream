"""NexaStream Python SDK (Item 26)

Honest chain state: NexaStream Chain (NXST, Cosmos SDK) is NOT launched — no mainnet,
no listing/liquidity, value US$ 0, planned max supply 1 billion, not community-audited.
The local chain endpoint is a legacy NST experiment (local-experimental) with no value.
"""
import urllib.request, json

class NexaStream:
    def __init__(self, api='http://localhost:3002', chain='http://localhost:3008'):
        self.api, self.chain, self.token = api, chain, None
    def _req(self, url, data=None):
        req = urllib.request.Request(url, headers={'Content-Type':'application/json'})
        if self.token: req.add_header('Authorization', f'Bearer {self.token}')
        body = json.dumps(data).encode() if data else None
        return json.loads(urllib.request.urlopen(req, body).read())
    def register(self,email,password,username): d=self._req(self.api+'/api/auth/register',{'email':email,'password':password,'username':username}); self.token=d.get('token'); return d
    def login(self,email,password): d=self._req(self.api+'/api/auth/login',{'email':email,'password':password}); self.token=d.get('token'); return d
    def feed(self): return self._req(self.api+'/api/reco/feed')
    def live_streams(self): return self._req(self.api+'/api/live/streams')
    def chain_info(self): return self._req(self.chain+'/api/chain')
    def chain_launch_status(self): return self._req(self.chain+'/api/chain')  # reports NOT_LAUNCHED / local-experimental
    # Deprecated alias kept for compatibility; mainnet not launched, never a launched network.
    def mainnet_gate(self): return self.chain_launch_status()
    def create_wallet(self): return self._req(self.chain.replace('3008','3009')+'/api/wallet/create')

if __name__=='__main__':
    ns = NexaStream()
    status = ns.chain_launch_status()
    print("Chain status (not launched):", json.dumps(status, indent=2) if status else "offline")
