window.__localAiHarness=function(pic,kind){
   const cfg={protocol:'ernie',model:'ernie-5.1',baseUrl:'https://example.invalid/v1',apiKey:'LOCAL_MOCK_ONLY',keyRevision:'mock'};
   aiConfig=()=>cfg;aiConfigDiagnosis=()=>({blocking:false});aiNeedsRelay=()=>true;aiRelayConsent=()=>false;
   window.qatest={consent:0,bundle:0,capture:null};
   askAiRelayConsent=async()=>{window.qatest.consent++;return true;};
   buildClientBundle=async()=>{window.qatest.bundle++;throw new Error('MOCK_STOP_NO_NETWORK');};
   if(kind==='hidden'||kind==='visible')callDshDirectRetry=async(...a)=>{window.qatest.capture={text:a[4],images:a[5].length};throw new Error('MOCK_CAPTURE_NO_NETWORK');};
   openAiDialog('gaodai',{text:'本地合成测试题',wrongOn:true,wrongText:'仅本机错解标记',wrongImages:[pic],images:kind==='incompatible'?[pic]:[]});
  };