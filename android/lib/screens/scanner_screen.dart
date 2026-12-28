import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../services/api.dart';
class ScannerScreen extends StatefulWidget{const ScannerScreen({super.key});@override State<ScannerScreen> createState()=>_ScannerScreenState();}
class _ScannerScreenState extends State<ScannerScreen>{String result='Point the camera at a laundry bag QR label';bool busy=false;
 Future<void> found(BarcodeCapture capture)async{if(busy)return;final code=capture.barcodes.first.rawValue;if(code==null)return;setState(()=>{busy=true,result='Looking up $code…'});try{final d=await Api.request('/track/$code');setState(()=>result='${d['tracking_code']}\\nStatus: ${d['status']}\\nBalance: ₹${d['balance']}');}catch(e){setState(()=>result=e.toString());}finally{await Future.delayed(const Duration(seconds:2));if(mounted)setState(()=>busy=false);}}
 @override Widget build(BuildContext context)=>Scaffold(appBar:AppBar(title:const Text('Scan bag label')),body:Column(children:[Expanded(child:MobileScanner(onDetect:found)),Padding(padding:const EdgeInsets.all(20),child:Text(result,textAlign:TextAlign.center,style:Theme.of(context).textTheme.titleMedium))]));}
