// NexaStream JS SDK (Item 26)
// Honest chain state: NexaStream Chain (NXST, Cosmos SDK) is NOT launched — no mainnet,
// no listing/liquidity, value US$ 0, planned max supply 1 billion, not community-audited.
// The local chain endpoint is a legacy NST experiment (local-experimental) with no value.
export class NexaStream {
  constructor({api='http://localhost:3002',chain='http://localhost:3008'}={}) {
    this.api=api; this.chain=chain; this.token=null;
  }
  async _req(url,opts={}){const r=await fetch(url,opts);return r.json()}
  async register(email,password,username){
    const d=await this._req(this.api+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,username})});
    this.token=d.token; return d;
  }
  async login(email,password){
    const d=await this._req(this.api+'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    this.token=d.token; return d;
  }
  async feed(){return this._req(this.api+'/api/reco/feed')}
  async liveStreams(){return this._req(this.api+'/api/live/streams')}
  async watch(videoId,seconds,completed=0){
    return this._req(this.api.replace(':3002',':3018')+'/api/analytics/watch',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({videoId,viewerId:'sdk_'+Math.random().toString(36).slice(2,8),seconds,completed})});
  }
  async chainInfo(){return this._req(this.chain+'/api/chain')}
  async chainLaunchStatus(){return this._req(this.chain+'/api/chain')} // reports NOT_LAUNCHED / local-experimental
  // Deprecated alias kept for compatibility; mainnet not launched, this never reports a launched network.
  async mainnetGate(){return this.chainLaunchStatus()}
  async createWallet(){return this._req(this.chain.replace(':3008',':3009')+'/api/wallet/create',{method:'POST'})}
}
export default NexaStream;
