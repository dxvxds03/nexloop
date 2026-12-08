# Erzeugt docs/utm.csv. Links nur hier ändern, dann: python3 docs/social/quelle/utm_plan.py
import csv, json, os
B='https://nexloop.eu'
W={'bp':'/wissen/batteriepass-2027/','rq':'/wissen/rezyklatanteil-batterien-2031/','li':'/wissen/lithium-recycling-quote/','lfp':'/wissen/lfp-batterien-recycling/','eb':'/wissen/e-bike-akku-entsorgen/','sg':'/wissen/build-for-recycling-siegel/'}
rows=[]
def add(id,kanal,seg,platz,datum,ziel,src,med,camp,content,hyp,wer,thema):
    url=f"{B}{ziel}?utm_source={src}&utm_medium={med}&utm_campaign={camp}&utm_content={content}"
    rows.append(dict(id=id,datum=datum,kanal=kanal,segment=seg,platzierung=platz,thema=thema,ziel=ziel,utm_source=src,utm_medium=med,utm_campaign=camp,utm_content=content,url=url,hypothese=hyp,verantwortlich=wer))
# Profil-Links (ganze Laufzeit)
add('profil-li','LinkedIn-Seite','alle','Website-Button im Profil','21.12.–30.01.','/','linkedin','social','alle_profil_2612','profil','–','David','Profil-Link')
add('profil-ig','Instagram','endkunden','Link in Bio','21.12.–24.01.','/akku-check/','instagram','social','endkunden_profil_2612','profil','C1–C4','David','Profil-Link')
add('profil-tt','TikTok','endkunden','Link im Profil (falls verfügbar)','21.12.–24.01.','/akku-check/','tiktok','social','endkunden_profil_2612','profil','C1–C4','David','Profil-Link')
add('profil-rd','Reddit','endkunden','Profil-Link','21.12.–24.01.','/akku-check/','reddit','social','endkunden_profil_2612','profil','C1–C4','David','Profil-Link')
# LinkedIn Unternehmensseite
L=[('li-p01','Di 22.12. 09:00','alle','/siegel/','alle_start_2612','Start: NEXLOOP ist online, das Siegel in vier Stufen','–'),
('li-p02','Do 07.01. 16:00','alle',W['bp'],'alle_batteriepass_2701','Batteriepass ab 18.02.2027: was drinsteht, was Recyclern fehlt','A1, B1'),
('li-p03','Di 12.01. 09:00','hersteller','/hersteller/','hersteller_rezyklat_2701','Motiv Rezyklat: Ihr Material kommt zurück','A1, A2'),
('li-p04','Do 14.01. 16:00','recycler','/recycler/','recycler_ausbeute_2701','Motiv Ausbeute: wissen, was reinkommt, bevor Sie öffnen','B1, B2'),
('li-p05','Di 19.01. 09:00','hersteller',W['rq'],'hersteller_quote_2701','Motiv Regulierung: Rezyklatquote 2031 (Grafik)','A2, A4'),
('li-p06','Mi 20.01. 16:00','recycler','/recycler/','recycler_sicherheit_2701','Motiv Sicherheit: Restladung und Brandrisiko im Wareneingang','B2'),
('li-p07','Do 21.01. 09:00','hersteller','/hersteller/','hersteller_nachweis_2701','Motiv Nachhaltigkeit: belegen statt behaupten','A2')]
for i,d,s,z,c,t,h in L: add(i,'LinkedIn-Seite',s,'Link im Beitrag',d,z,'linkedin','social',c,i,h,'David',t)
# LinkedIn persönliches Profil (David)
T=[('li-d01','Fr 08.01. 09:00','alle','/','alle_persoenlich_2701','Persönlich: warum ich an NEXLOOP arbeite','A1, B1'),
('li-d02','Mo 11.01. 09:00','hersteller','/hersteller/','hersteller_persoenlich_2701','Frage an OEMs: Was müsste ein Recycling-Siegel Ihnen bringen?','A1, A2'),
('li-d03','Mi 13.01. 09:00','recycler','/recycler/','recycler_persoenlich_2701','Frage an Recycler: Was wissen Sie beim Wareneingang?','B1, B2'),
('li-d04','Mo 18.01. 09:00','hersteller','/hersteller/preise/','hersteller_persoenlich_2701','Stufen und Preise des Siegels, Pilotplätze','A3'),
('li-d05','Fr 22.01. 09:00','recycler','/recycler/preise/','recycler_persoenlich_2701','Datenzugang oder Anlagenmodul: was wäre Ihnen mehr wert?','B3')]
for i,d,s_,z,c,t,h in T: add(i,'LinkedIn-Profil David',s_,'Link im Beitrag',d,z,'linkedin','social',c,i,h,'David',t)
# Instagram (Feed + Story mit Link-Sticker; Link nur in der Story klickbar)
I=[('ig-p01','Mo 21.12. 18:00','Karussell','/akku-check/','endkunden_akkucheck_2612','Zwei Akkus. Welchen nimmst du? (Vorlage Akku-Check)','C2, C3'),
('ig-p02','Di 22.12. 18:00','Reel','/akku-check/','endkunden_akkucheck_2612','Was passiert mit deinem E-Bike-Akku, wenn er durch ist?','C1'),
('ig-p03','Mi 23.12. 18:00','Karussell',W['sg'],'endkunden_siegel_2612','Das Siegel in vier Stufen','C2'),
('ig-p04','Mo 28.12. 18:00','Reel','/akku-check/','endkunden_akkucheck_2612','Neuer Akku zu Weihnachten? Eine Frage an dich','C2, C3'),
('ig-p05','Mi 30.12. 18:00','Story-Umfrage','/akku-check/','endkunden_akkucheck_2612','Umfrage-Sticker: Würdest du für einen recycelbaren Akku mehr zahlen? Dann Link-Sticker','C1'),
('ig-p06','Di 05.01. 18:00','Karussell',W['rq'],'endkunden_rezyklat_2701','Ab 2031 muss Rezyklat in neue Batterien (Vorlage Wissen)','C1'),
('ig-p07','Mi 06.01. 18:00','Reel',W['eb'],'endkunden_ebike_2701','Ist mein E-Bike-Akku recycelbar?','C1'),
('ig-p08','Do 07.01. 18:00','Reel','/akku-check/','endkunden_akkucheck_2701','Akku-Check: 30 Sekunden, eine Frage','C2, C3'),
('ig-p09','Di 12.01. 18:00','Karussell',W['eb'],'endkunden_ebike_2701','Was steckt in einem Akku? Kobalt, Lithium, Nickel','C1'),
('ig-p10','Mi 13.01. 18:00','Reel',W['sg'],'endkunden_siegel_2701','So wird ein Akku recycelt, in 30 Sekunden (Illustrationen)','C1'),
('ig-p11','Do 14.01. 18:00','Karussell','/akku-check/','endkunden_akkucheck_2701','Zwei Akkus, zweite Runde (gleiche Frage, neues Motiv)','C2, C3'),
('ig-p12','Di 19.01. 18:00','Karussell',W['bp'],'endkunden_batteriepass_2701','Batteriepass: was ab 2027 drinsteht','C1'),
('ig-p13','Mi 20.01. 18:00','Reel',W['eb'],'endkunden_ebike_2701','Alten Akku richtig abgeben: wohin damit?','C1'),
('ig-p14','Do 21.01. 18:00','Karussell','/akku-check/','endkunden_akkucheck_2701','Letzter Aufruf Akku-Check, dann Newsletter-Hinweis','C2–C4')]
for i,d,f,z,c,t,h in I: add(i,'Instagram','endkunden',f'{f}, Link per Story-Sticker',d,z,'instagram','social',c,i,h,'David',t)
# TikTok optional: Reels wiederverwenden
for n,(src,d) in enumerate([('ig-p02','Mi 23.12.'),('ig-p07','Do 07.01.'),('ig-p10','Do 14.01.'),('ig-p13','Do 21.01.')],1):
    r=[x for x in rows if x['id']==src][0]
    add(f'tt-p0{n}','TikTok (optional)','endkunden','Video, Link im Profil',d+' 18:00',r['ziel'],'tiktok','social',r['utm_campaign'],f'tt-p0{n}',r['hypothese'],'David','Zweitverwertung von '+src)
# Reddit/Foren
for i,d,src,ct,t in [('rd-p01','KW 1, ab 04.01.','reddit','rd-p01','Umfrage für Studierendenprojekt: welchen Akku würdet ihr nehmen? (Subreddit nach Regelprüfung)'),
                     ('rd-p02','KW 2, ab 11.01.','reddit','rd-p02','Zweites Subreddit, gleiche Umfrage, offen als Studierendenprojekt'),
                     ('fo-p01','KW 2, ab 11.01.','forum','fo-p01-pedelecforum','Thread in einem E-Bike-Forum, vorher Moderation fragen'),
                     ('fo-p02','KW 3, ab 18.01.','forum','fo-p02-goingelectric','Thread in einem E-Auto-Forum, vorher Moderation fragen')]:
    add(i,'Reddit/Foren','endkunden','Beitrag mit Offenlegung',d,'/akku-check/',src,'social','endkunden_umfrage_2701',ct,'C2, C3 (getrennt auswerten)','David',t)
# Anzeigen T4 (nur bei Budget-Freigabe)
for m in ['motiv-recycling','motiv-neutral']:
    add(f'ad-ig-{m}','Instagram-Anzeige (T4, nur mit Budget)','endkunden','Anzeige','28.12.–17.01.','/akku-check/','instagram','paid_social','endkunden_anzeige_2612',m,'C1','David','Anzeigenmotiv '+m)
# E-Mail-Wellen und QR (aus dem Plan, damit alles an einer Stelle steht)
for i,s,z,w,c in [('mail-h-w1','hersteller','/hersteller/','Welle 1, 07.01.','hersteller_direkt_2701'),('mail-r-w1','recycler','/recycler/','Welle 1, 07.01.','recycler_direkt_2701'),('mail-h-w2','hersteller','/hersteller/','Welle 2, 18.01.','hersteller_direkt_2701'),('mail-r-w2','recycler','/recycler/','Welle 2, 18.01.','recycler_direkt_2701')]:
    add(i,'E-Mail','%s'%s,'persönliche Mail',w,z,'email','email',c,i.split('-')[-1],'A1/B1','David','Direktansprache '+w)
add('qr-flyer','QR-Code','alle','Flyer, Poster, Messe','bei Bedarf','/','qr','offline','alle_flyer_2612','flyer-v1','–','David','QR-Code auf Drucksachen')
cols=['id','datum','kanal','segment','platzierung','thema','ziel','utm_source','utm_medium','utm_campaign','utm_content','url','hypothese']
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','utm.csv'),'w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=cols,extrasaction='ignore'); w.writeheader(); w.writerows(rows)
print(len(rows))
