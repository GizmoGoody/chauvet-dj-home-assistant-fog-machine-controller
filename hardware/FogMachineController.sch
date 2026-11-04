<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE eagle SYSTEM "eagle.dtd">
<eagle version="9.6.2">
<drawing>
<settings><setting alwaysvectorfont="no"/><setting verticaltext="up"/></settings>
<grid distance="0.1" unitdist="inch" unit="inch" style="lines" multiple="1" display="no" altdistance="0.01" altunitdist="inch" altunit="inch"/>
<layers>
<layer number="1" name="Top" color="7" fill="1" visible="yes" active="yes"/>
<layer number="16" name="Bottom" color="7" fill="1" visible="yes" active="yes"/>
<layer number="17" name="Pads" color="7" fill="1" visible="yes" active="yes"/>
<layer number="18" name="Vias" color="7" fill="1" visible="yes" active="yes"/>
<layer number="19" name="Unrouted" color="7" fill="1" visible="yes" active="yes"/>
<layer number="20" name="Dimension" color="7" fill="1" visible="yes" active="yes"/>
<layer number="21" name="tPlace" color="7" fill="1" visible="yes" active="yes"/>
<layer number="22" name="bPlace" color="7" fill="1" visible="yes" active="yes"/>
<layer number="25" name="tNames" color="7" fill="1" visible="yes" active="yes"/>
<layer number="26" name="bNames" color="7" fill="1" visible="yes" active="yes"/>
<layer number="27" name="tValues" color="7" fill="1" visible="yes" active="yes"/>
<layer number="28" name="bValues" color="7" fill="1" visible="yes" active="yes"/>
<layer number="29" name="tStop" color="7" fill="1" visible="yes" active="yes"/>
<layer number="30" name="bStop" color="7" fill="1" visible="yes" active="yes"/>
<layer number="31" name="tCream" color="7" fill="1" visible="yes" active="yes"/>
<layer number="32" name="bCream" color="7" fill="1" visible="yes" active="yes"/>
<layer number="35" name="tGlue" color="7" fill="1" visible="yes" active="yes"/>
<layer number="36" name="bGlue" color="7" fill="1" visible="yes" active="yes"/>
<layer number="39" name="tKeepout" color="7" fill="1" visible="yes" active="yes"/>
<layer number="40" name="bKeepout" color="7" fill="1" visible="yes" active="yes"/>
<layer number="41" name="tRestrict" color="7" fill="1" visible="yes" active="yes"/>
<layer number="42" name="bRestrict" color="7" fill="1" visible="yes" active="yes"/>
<layer number="43" name="vRestrict" color="7" fill="1" visible="yes" active="yes"/>
<layer number="44" name="Drills" color="7" fill="1" visible="yes" active="yes"/>
<layer number="45" name="Holes" color="7" fill="1" visible="yes" active="yes"/>
<layer number="46" name="Milling" color="7" fill="1" visible="yes" active="yes"/>
<layer number="47" name="Measures" color="7" fill="1" visible="yes" active="yes"/>
<layer number="48" name="Document" color="7" fill="1" visible="yes" active="yes"/>
<layer number="49" name="Reference" color="7" fill="1" visible="yes" active="yes"/>
<layer number="51" name="tDocu" color="7" fill="1" visible="yes" active="yes"/>
<layer number="52" name="bDocu" color="7" fill="1" visible="yes" active="yes"/>
<layer number="88" name="SimResults" color="7" fill="1" visible="yes" active="yes"/>
<layer number="89" name="SimProbes" color="7" fill="1" visible="yes" active="yes"/>
<layer number="90" name="Modules" color="7" fill="1" visible="yes" active="yes"/>
<layer number="91" name="Nets" color="7" fill="1" visible="yes" active="yes"/>
<layer number="92" name="Busses" color="7" fill="1" visible="yes" active="yes"/>
<layer number="93" name="Pins" color="7" fill="1" visible="yes" active="yes"/>
<layer number="94" name="Symbols" color="7" fill="1" visible="yes" active="yes"/>
<layer number="95" name="Names" color="7" fill="1" visible="yes" active="yes"/>
<layer number="96" name="Values" color="7" fill="1" visible="yes" active="yes"/>
<layer number="97" name="Info" color="7" fill="1" visible="yes" active="yes"/>
<layer number="98" name="Guide" color="7" fill="1" visible="yes" active="yes"/>
</layers>
<schematic xreflabel="%F%N/%S.%C%R" xrefpart="/%S.%C%R">
<description>Fog Machine Controller (GizmoGoody). ESPHome controller for the Chauvet DJ Hurricane 1600 remote port.</description>
<libraries><library name="fog_controller">
<description>Parts for the Fog Machine Controller</description>
<packages>
<package name="AXIAL-0.4IN"><description>Axial resistor, 1/4 W, 10.16 mm (0.4 in) pitch: DIN0207 (6.3 x 2.5 mm body), 0.8 mm drill, 1.6 mm pads. Refdes and value centred inside the body, refdes on top</description><pad name="1" x="-5.080" y="0.000" drill="0.8" diameter="1.6"/><pad name="2" x="5.080" y="0.000" drill="0.8" diameter="1.6"/><wire x1="-3.150" y1="1.300" x2="3.150" y2="1.300" width="0.2" layer="21"/><wire x1="3.150" y1="1.300" x2="3.150" y2="-1.300" width="0.2" layer="21"/><wire x1="3.150" y1="-1.300" x2="-3.150" y2="-1.300" width="0.2" layer="21"/><wire x1="-3.150" y1="-1.300" x2="-3.150" y2="1.300" width="0.2" layer="21"/><text x="0" y="0.12" size="0.75" layer="25" align="bottom-center">&gt;NAME</text><text x="0" y="-0.12" size="0.75" layer="21" align="top-center">&gt;VALUE</text></package>
<package name="LED-5MM"><description>5 mm LED, 2.54 mm pitch. Square pad = cathode (pin 1, IPC-7351). Leads bent 90 degrees, body past the board edge (+y side): silkscreen shows polarity only (+ = anode, bar = cathode / flat side)</description><pad name="A" x="-1.270" y="0.000" drill="0.8" diameter="1.6"/><pad name="K" x="1.270" y="0.000" drill="0.8" diameter="1.6" shape="square"/><text x="-2.35" y="0" size="0.8" layer="21" align="center-right">+</text><wire x1="2.550" y1="-1.000" x2="2.550" y2="1.000" width="0.3" layer="21"/><text x="0" y="1.05" size="0.7" layer="25" align="bottom-center">&gt;NAME</text></package>
<package name="TO92-EBC"><description>TO-92, inline 2.54 mm pitch, flat face toward -Y. Pads 1-3 = E, B, C (2N2222A, PN2222A, 2N3904)</description><pad name="1" x="-2.540" y="0.000" drill="0.8" diameter="1.6"/><pad name="2" x="0.000" y="0.000" drill="0.8" diameter="1.6"/><pad name="3" x="2.540" y="0.000" drill="0.8" diameter="1.6"/><wire x1="-3.200" y1="-1.300" x2="3.200" y2="-1.300" width="0.254" layer="21"/><wire x1="-3.2" y1="-1.3" x2="3.2" y2="-1.3" width="0.254" layer="21" curve="-140"/><text x="-2.54" y="-1.55" size="0.7" layer="21" align="top-center">E</text><text x="0.00" y="-1.55" size="0.7" layer="21" align="top-center">B</text><text x="2.54" y="-1.55" size="0.7" layer="21" align="top-center">C</text><text x="3.7" y="0" size="1" layer="25" align="center-left">&gt;NAME</text></package><package name="TO92-DGS"><description>TO-92, inline 2.54 mm pitch, flat face toward -Y. Pads 1-3 = D, G, S (BS170)</description><pad name="1" x="-2.540" y="0.000" drill="0.8" diameter="1.6"/><pad name="2" x="0.000" y="0.000" drill="0.8" diameter="1.6"/><pad name="3" x="2.540" y="0.000" drill="0.8" diameter="1.6"/><wire x1="-3.200" y1="-1.300" x2="3.200" y2="-1.300" width="0.254" layer="21"/><wire x1="-3.2" y1="-1.3" x2="3.2" y2="-1.3" width="0.254" layer="21" curve="-140"/><text x="-2.54" y="-1.55" size="0.7" layer="21" align="top-center">D</text><text x="0.00" y="-1.55" size="0.7" layer="21" align="top-center">G</text><text x="2.54" y="-1.55" size="0.7" layer="21" align="top-center">S</text><text x="3.7" y="0" size="1" layer="25" align="center-left">&gt;NAME</text></package>
<package name="DO35"><description>DO-35 axial diode, 7.62 mm pitch. Square pad and heavy band = cathode (pin 1, IPC-7351)</description><pad name="A" x="-3.810" y="0.000" drill="0.8" diameter="1.6"/><pad name="C" x="3.810" y="0.000" drill="0.8" diameter="1.6" shape="square"/><wire x1="-2.000" y1="0.900" x2="2.000" y2="0.900" width="0.2" layer="21"/><wire x1="2.000" y1="0.900" x2="2.000" y2="-0.900" width="0.2" layer="21"/><wire x1="2.000" y1="-0.900" x2="-2.000" y2="-0.900" width="0.2" layer="21"/><wire x1="-2.000" y1="-0.900" x2="-2.000" y2="0.900" width="0.2" layer="21"/><rectangle x1="1.1" y1="-0.9" x2="1.7" y2="0.9" layer="21"/><text x="-0.45" y="0" size="0.75" layer="25" align="center">&gt;NAME</text></package>
<package name="CAP-RADIAL-5.08"><description>Radial ceramic/film capacitor, 5.08 mm pitch (2.54 mm parts fit with legs bent out)</description><pad name="1" x="-2.540" y="0.000" drill="0.8" diameter="1.6"/><pad name="2" x="2.540" y="0.000" drill="0.8" diameter="1.6"/><wire x1="-3.600" y1="1.300" x2="3.600" y2="1.300" width="0.254" layer="21"/><wire x1="3.600" y1="1.300" x2="3.600" y2="-1.300" width="0.254" layer="21"/><wire x1="3.600" y1="-1.300" x2="-3.600" y2="-1.300" width="0.254" layer="21"/><wire x1="-3.600" y1="-1.300" x2="-3.600" y2="1.300" width="0.254" layer="21"/><text x="4.0" y="0" size="1" layer="25" align="center-left">&gt;NAME</text></package>
<package name="XIAO-THT"><description>Seeed Studio XIAO ESP32-S3, through-hole. Geometry from Seeed's OPL KiCad library footprint XIAO-ESP32-S3-DIP: 2x7 pins at 2.54 mm pitch, rows 15.24 mm apart; module 21 x 17.8 mm, its outline offset 0.06 mm toward the USB end; USB-C overhangs the module edge by 1.5 mm. Pads 1-7 = D0-D6 (pad 1 at the USB end), 8-14 = 5V, GND, 3V3, D10, D9, D8, D7. Pads enlarged from Seeed's 0.889/1.524 mm to 1.0/1.8 mm so they take both the XIAO's own header pins (direct solder) and the tails of 2x 1x7 2.54 mm female headers (socketed); the inner silkscreen strips show the header bodies</description><pad name="1" x="-7.620" y="7.620" drill="1.0" diameter="1.8" shape="square"/><pad name="8" x="7.620" y="7.620" drill="1.0" diameter="1.8"/><pad name="2" x="-7.620" y="5.080" drill="1.0" diameter="1.8"/><pad name="9" x="7.620" y="5.080" drill="1.0" diameter="1.8"/><pad name="3" x="-7.620" y="2.540" drill="1.0" diameter="1.8"/><pad name="10" x="7.620" y="2.540" drill="1.0" diameter="1.8"/><pad name="4" x="-7.620" y="0.000" drill="1.0" diameter="1.8"/><pad name="11" x="7.620" y="0.000" drill="1.0" diameter="1.8"/><pad name="5" x="-7.620" y="-2.540" drill="1.0" diameter="1.8"/><pad name="12" x="7.620" y="-2.540" drill="1.0" diameter="1.8"/><pad name="6" x="-7.620" y="-5.080" drill="1.0" diameter="1.8"/><pad name="13" x="7.620" y="-5.080" drill="1.0" diameter="1.8"/><pad name="7" x="-7.620" y="-7.620" drill="1.0" diameter="1.8"/><pad name="14" x="7.620" y="-7.620" drill="1.0" diameter="1.8"/><wire x1="-8.900" y1="-10.425" x2="8.900" y2="-10.425" width="0.2" layer="21"/><wire x1="8.900" y1="-10.425" x2="8.900" y2="10.550" width="0.2" layer="21"/><wire x1="8.900" y1="10.550" x2="-8.900" y2="10.550" width="0.2" layer="21"/><wire x1="-8.900" y1="10.550" x2="-8.900" y2="-10.425" width="0.2" layer="21"/><wire x1="-4.500" y1="10.550" x2="-4.500" y2="12.050" width="0.2" layer="51"/><wire x1="-4.500" y1="12.050" x2="4.500" y2="12.050" width="0.2" layer="51"/><wire x1="4.500" y1="12.050" x2="4.500" y2="10.550" width="0.2" layer="51"/><wire x1="-6.350" y1="-8.890" x2="-6.350" y2="8.890" width="0.2" layer="21"/><wire x1="-8.900" y1="8.890" x2="-6.350" y2="8.890" width="0.2" layer="21"/><wire x1="-8.900" y1="-8.890" x2="-6.350" y2="-8.890" width="0.2" layer="21"/><wire x1="6.350" y1="-8.890" x2="6.350" y2="8.890" width="0.2" layer="21"/><wire x1="8.900" y1="8.890" x2="6.350" y2="8.890" width="0.2" layer="21"/><wire x1="8.900" y1="-8.890" x2="6.350" y2="-8.890" width="0.2" layer="21"/><text x="0" y="0.06" size="1" layer="25" rot="R180" align="center">&gt;NAME</text></package>
<package name="HDR-1X5"><description>1x5 2.54 mm header</description><pad name="1" x="0.000" y="5.080" drill="1.0" diameter="1.7" shape="square"/><pad name="2" x="0.000" y="2.540" drill="1.0" diameter="1.7"/><pad name="3" x="0.000" y="0.000" drill="1.0" diameter="1.7"/><pad name="4" x="0.000" y="-2.540" drill="1.0" diameter="1.7"/><pad name="5" x="0.000" y="-5.080" drill="1.0" diameter="1.7"/><wire x1="-1.270" y1="6.350" x2="1.270" y2="6.350" width="0.254" layer="21"/><wire x1="1.270" y1="6.350" x2="1.270" y2="-6.350" width="0.254" layer="21"/><wire x1="1.270" y1="-6.350" x2="-1.270" y2="-6.350" width="0.254" layer="21"/><wire x1="-1.270" y1="-6.350" x2="-1.270" y2="6.350" width="0.254" layer="21"/><text x="0" y="-7.0" size="1" layer="25" rot="R90" align="center-right">&gt;NAME</text></package>
<package name="DIN5-UXCELL-RA"><description>uxcell 5-pin 180 degree right-angle DIN PCB socket (Amazon, "uxcell 5 Pcs DIN 5 Pin PCB Mounting Female Sockets"). Same pin pattern as TruConnect 20-0551 (Rapid), confirmed by measuring the part 2026-11: pins 0.52 x 1.0 mm, front legs 0.9 x 0.22 mm, body 19.84 wide x 15.2 deep x 19.75 high, front plate 2.31, opening 14.0 with its centre 10.0 above the board. Origin = middle of the socket's front face, which faces -x. Placed 1.4 mm past the board edge: silkscreen from x = 1.4 (the edge) back, the overhanging front on tDocu. Pads 1-5 = DIN pins (1 5V, 2 Ready, 3 Zero, 4 Con, 5 Gnd); S1/S2 = metal front legs, plated, no net (they anchor the socket and stay isolated from the circuit)</description><pad name="1" x="12.500" y="-7.500" drill="1.4" diameter="2.4" shape="square"/><pad name="2" x="12.500" y="0.000" drill="1.4" diameter="2.4"/><pad name="3" x="12.500" y="7.500" drill="1.4" diameter="2.4"/><pad name="4" x="15.000" y="-5.000" drill="1.4" diameter="2.4"/><pad name="5" x="15.000" y="5.000" drill="1.4" diameter="2.4"/><pad name="S1" x="3.000" y="-5.000" drill="1.2" diameter="2.0"/><pad name="S2" x="3.000" y="5.000" drill="1.2" diameter="2.0"/><wire x1="1.400" y1="-9.920" x2="15.200" y2="-9.920" width="0.2" layer="21"/><wire x1="1.400" y1="9.920" x2="15.200" y2="9.920" width="0.2" layer="21"/><wire x1="15.200" y1="-9.920" x2="15.200" y2="-6.500" width="0.2" layer="21"/><wire x1="15.200" y1="-3.500" x2="15.200" y2="3.500" width="0.2" layer="21"/><wire x1="15.200" y1="6.500" x2="15.200" y2="9.920" width="0.2" layer="21"/><wire x1="0.000" y1="-9.920" x2="1.400" y2="-9.920" width="0.2" layer="51"/><wire x1="0.000" y1="9.920" x2="1.400" y2="9.920" width="0.2" layer="51"/><wire x1="0.000" y1="-9.920" x2="0.000" y2="9.920" width="0.6" layer="51"/><wire x1="2.310" y1="-9.920" x2="2.310" y2="9.920" width="0.1" layer="51"/><text x="10.900" y="-5.600" size="0.7" layer="21" rot="R270">1</text><text x="10.900" y="1.900" size="0.7" layer="21" rot="R270">2</text><text x="10.900" y="9.400" size="0.7" layer="21" rot="R270">3</text><text x="13.400" y="-3.100" size="0.7" layer="21" rot="R270">4</text><text x="13.400" y="6.900" size="0.7" layer="21" rot="R270">5</text><text x="8.5" y="0" size="1" layer="25" rot="R270" align="center">&gt;NAME</text></package>
<package name="HDR-1X3"><description>1x3 2.54 mm header for the fluid level strips: 1 LEVEL, 2 REFERENCE, 3 GND. GND is optional: a wire from it to a machine chassis screw (ring terminal) only if DIN pin 5 alone proves too weak; measure AC and DC volts between pin 5 and the chassis with the machine on before ever fitting it</description><pad name="1" x="0.000" y="2.540" drill="1.0" diameter="1.7" shape="square"/><pad name="2" x="0.000" y="0.000" drill="1.0" diameter="1.7"/><pad name="3" x="0.000" y="-2.540" drill="1.0" diameter="1.7"/><wire x1="-1.270" y1="3.810" x2="1.270" y2="3.810" width="0.254" layer="21"/><wire x1="1.270" y1="3.810" x2="1.270" y2="-3.810" width="0.254" layer="21"/><wire x1="1.270" y1="-3.810" x2="-1.270" y2="-3.810" width="0.254" layer="21"/><wire x1="-1.270" y1="-3.810" x2="-1.270" y2="3.810" width="0.254" layer="21"/><text x="0" y="4.3" size="1" layer="25" align="bottom-center">&gt;NAME</text></package>
<package name="DO41"><description>DO-41 axial diode (1N5817 Schottky), 10.16 mm pitch, 1.0 mm drill, 1.8 mm pads. Square pad and heavy band = cathode (pin 1, IPC-7351)</description><pad name="A" x="-5.080" y="0.000" drill="1.0" diameter="1.8"/><pad name="C" x="5.080" y="0.000" drill="1.0" diameter="1.8" shape="square"/><wire x1="-2.700" y1="1.400" x2="2.700" y2="1.400" width="0.2" layer="21"/><wire x1="2.700" y1="1.400" x2="2.700" y2="-1.400" width="0.2" layer="21"/><wire x1="2.700" y1="-1.400" x2="-2.700" y2="-1.400" width="0.2" layer="21"/><wire x1="-2.700" y1="-1.400" x2="-2.700" y2="1.400" width="0.2" layer="21"/><rectangle x1="1.700" y1="-1.400" x2="2.400" y2="1.400" layer="21"/><text x="-0.5" y="0" size="0.8" layer="25" align="center">&gt;NAME</text></package>
<package name="HDR-1X2"><description>1x2 2.54 mm header, external 5V power in: 1 5V (square), 2 GND. Feeds the XIAO 5V pad through D2</description><pad name="1" x="-1.270" y="0.000" drill="1.0" diameter="1.7" shape="square"/><pad name="2" x="1.270" y="0.000" drill="1.0" diameter="1.7"/><wire x1="-2.540" y1="1.270" x2="2.540" y2="1.270" width="0.254" layer="21"/><wire x1="2.540" y1="1.270" x2="2.540" y2="-1.270" width="0.254" layer="21"/><wire x1="2.540" y1="-1.270" x2="-2.540" y2="-1.270" width="0.254" layer="21"/><wire x1="-2.540" y1="-1.270" x2="-2.540" y2="1.270" width="0.254" layer="21"/><text x="-3.47" y="2.0" size="1" layer="25" align="center">&gt;NAME</text></package>
<package name="HDR-1X6"><description>1x6 2.54 mm header</description><pad name="1" x="0.000" y="6.350" drill="1.0" diameter="1.7" shape="square"/><pad name="2" x="0.000" y="3.810" drill="1.0" diameter="1.7"/><pad name="3" x="0.000" y="1.270" drill="1.0" diameter="1.7"/><pad name="4" x="0.000" y="-1.270" drill="1.0" diameter="1.7"/><pad name="5" x="0.000" y="-3.810" drill="1.0" diameter="1.7"/><pad name="6" x="0.000" y="-6.350" drill="1.0" diameter="1.7"/><wire x1="-1.270" y1="7.620" x2="1.270" y2="7.620" width="0.254" layer="21"/><wire x1="1.270" y1="7.620" x2="1.270" y2="-7.620" width="0.254" layer="21"/><wire x1="1.270" y1="-7.620" x2="-1.270" y2="-7.620" width="0.254" layer="21"/><wire x1="-1.270" y1="-7.620" x2="-1.270" y2="7.620" width="0.254" layer="21"/><text x="-1.27" y="8.2" size="1" layer="25">&gt;NAME</text></package>
</packages><symbols>
<symbol name="R"><pin name="1" x="-5.080" y="0.000" visible="off" length="short" direction="pas" rot="R0"/><pin name="2" x="5.080" y="0.000" visible="off" length="short" direction="pas" rot="R180"/><wire x1="-2.540" y1="0.889" x2="2.540" y2="0.889" width="0.254" layer="94"/><wire x1="2.540" y1="0.889" x2="2.540" y2="-0.889" width="0.254" layer="94"/><wire x1="2.540" y1="-0.889" x2="-2.540" y2="-0.889" width="0.254" layer="94"/><wire x1="-2.540" y1="-0.889" x2="-2.540" y2="0.889" width="0.254" layer="94"/><text x="-2.540" y="2.770" size="1.778" layer="95">&gt;NAME</text><text x="-2.540" y="-1.548" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="C"><pin name="1" x="-5.080" y="0.000" visible="off" length="short" direction="pas" rot="R0"/><pin name="2" x="5.080" y="0.000" visible="off" length="short" direction="pas" rot="R180"/><wire x1="-2.540" y1="0.000" x2="-0.508" y2="0.000" width="0.254" layer="94"/><wire x1="-0.508" y1="1.524" x2="-0.508" y2="-1.524" width="0.4064" layer="94"/><wire x1="0.508" y1="1.524" x2="0.508" y2="-1.524" width="0.4064" layer="94"/><wire x1="0.508" y1="0.000" x2="2.540" y2="0.000" width="0.254" layer="94"/><text x="-2.540" y="3.070" size="1.778" layer="95">&gt;NAME</text><text x="-2.540" y="-1.248" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="LED"><pin name="A" x="-5.080" y="0.000" visible="off" length="short" direction="pas" rot="R0"/><pin name="C" x="5.080" y="0.000" visible="off" length="short" direction="pas" rot="R180"/><wire x1="-2.540" y1="0.000" x2="-1.270" y2="0.000" width="0.254" layer="94"/><wire x1="-1.270" y1="1.270" x2="-1.270" y2="-1.270" width="0.254" layer="94"/><wire x1="-1.270" y1="1.270" x2="1.270" y2="0.000" width="0.254" layer="94"/><wire x1="1.270" y1="0.000" x2="-1.270" y2="-1.270" width="0.254" layer="94"/><wire x1="1.270" y1="1.270" x2="1.270" y2="-1.270" width="0.254" layer="94"/><wire x1="1.270" y1="0.000" x2="2.540" y2="0.000" width="0.254" layer="94"/><wire x1="0.000" y1="1.500" x2="1.000" y2="2.500" width="0.254" layer="94"/><wire x1="1.000" y1="1.500" x2="2.000" y2="2.500" width="0.254" layer="94"/><text x="-2.540" y="3.870" size="1.778" layer="95">&gt;NAME</text><text x="-2.540" y="-0.448" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="DIODE"><pin name="A" x="-5.080" y="0.000" visible="off" length="short" direction="pas" rot="R0"/><pin name="C" x="5.080" y="0.000" visible="off" length="short" direction="pas" rot="R180"/><wire x1="-2.540" y1="0.000" x2="-1.270" y2="0.000" width="0.254" layer="94"/><wire x1="-1.270" y1="1.270" x2="-1.270" y2="-1.270" width="0.254" layer="94"/><wire x1="-1.270" y1="1.270" x2="1.270" y2="0.000" width="0.254" layer="94"/><wire x1="1.270" y1="0.000" x2="-1.270" y2="-1.270" width="0.254" layer="94"/><wire x1="1.270" y1="1.270" x2="1.270" y2="-1.270" width="0.254" layer="94"/><wire x1="1.270" y1="0.000" x2="2.540" y2="0.000" width="0.254" layer="94"/><text x="-2.540" y="3.070" size="1.778" layer="95">&gt;NAME</text><text x="-2.540" y="-1.248" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="NPN"><pin name="B" x="-5.080" y="0.000" visible="off" length="short" direction="pas" rot="R0"/><pin name="C" x="2.540" y="5.080" visible="off" length="short" direction="pas" rot="R270"/><pin name="E" x="2.540" y="-5.080" visible="off" length="short" direction="pas" rot="R90"/><wire x1="-2.540" y1="0.000" x2="0.000" y2="0.000" width="0.254" layer="94"/><wire x1="0.000" y1="1.905" x2="0.000" y2="-1.905" width="0.508" layer="94"/><wire x1="0.000" y1="0.600" x2="2.540" y2="2.540" width="0.254" layer="94"/><wire x1="0.000" y1="-0.600" x2="2.540" y2="-2.540" width="0.254" layer="94"/><wire x1="2.540" y1="-2.540" x2="1.400" y2="-1.100" width="0.254" layer="94"/><wire x1="2.540" y1="-2.540" x2="1.000" y2="-2.100" width="0.254" layer="94"/><circle x="0.6" y="0" radius="3.4" width="0.254" layer="94"/><text x="4.5" y="0.5" size="1.778" layer="95">&gt;NAME</text><text x="4.5" y="-2.3" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="NMOS"><pin name="G" x="-5.080" y="0.000" visible="off" length="short" direction="pas" rot="R0"/><pin name="D" x="2.540" y="5.080" visible="off" length="short" direction="pas" rot="R270"/><pin name="S" x="2.540" y="-5.080" visible="off" length="short" direction="pas" rot="R90"/><wire x1="-2.540" y1="0.000" x2="-0.800" y2="0.000" width="0.254" layer="94"/><wire x1="-0.800" y1="1.905" x2="-0.800" y2="-1.905" width="0.254" layer="94"/><wire x1="0.000" y1="2.200" x2="0.000" y2="-2.200" width="0.508" layer="94"/><wire x1="0.000" y1="1.600" x2="2.540" y2="1.600" width="0.254" layer="94"/><wire x1="2.540" y1="1.600" x2="2.540" y2="2.540" width="0.254" layer="94"/><wire x1="0.000" y1="-1.600" x2="2.540" y2="-1.600" width="0.254" layer="94"/><wire x1="2.540" y1="-1.600" x2="2.540" y2="-2.540" width="0.254" layer="94"/><wire x1="0.000" y1="0.000" x2="2.540" y2="0.000" width="0.254" layer="94"/><wire x1="2.540" y1="0.000" x2="2.540" y2="-1.600" width="0.254" layer="94"/><wire x1="0.000" y1="0.000" x2="1.000" y2="0.600" width="0.254" layer="94"/><wire x1="0.000" y1="0.000" x2="1.000" y2="-0.600" width="0.254" layer="94"/><text x="4.5" y="0.5" size="1.778" layer="95">&gt;NAME</text><text x="4.5" y="-2.3" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="XIAO"><pin name="IO1" x="-15.240" y="7.620" visible="pin" length="middle" direction="io" rot="R0"/><pin name="5V" x="15.240" y="7.620" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="IO2" x="-15.240" y="5.080" visible="pin" length="middle" direction="io" rot="R0"/><pin name="GND" x="15.240" y="5.080" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="IO3" x="-15.240" y="2.540" visible="pin" length="middle" direction="io" rot="R0"/><pin name="3V3" x="15.240" y="2.540" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="IO4" x="-15.240" y="0.000" visible="pin" length="middle" direction="io" rot="R0"/><pin name="IO9" x="15.240" y="0.000" visible="pin" length="middle" direction="io" rot="R180"/><pin name="IO5" x="-15.240" y="-2.540" visible="pin" length="middle" direction="io" rot="R0"/><pin name="IO8" x="15.240" y="-2.540" visible="pin" length="middle" direction="io" rot="R180"/><pin name="IO6" x="-15.240" y="-5.080" visible="pin" length="middle" direction="io" rot="R0"/><pin name="IO7" x="15.240" y="-5.080" visible="pin" length="middle" direction="io" rot="R180"/><pin name="IO43" x="-15.240" y="-7.620" visible="pin" length="middle" direction="io" rot="R0"/><pin name="IO44" x="15.240" y="-7.620" visible="pin" length="middle" direction="io" rot="R180"/><wire x1="-10.160" y1="10.160" x2="10.160" y2="10.160" width="0.254" layer="94"/><wire x1="10.160" y1="10.160" x2="10.160" y2="-10.160" width="0.254" layer="94"/><wire x1="10.160" y1="-10.160" x2="-10.160" y2="-10.160" width="0.254" layer="94"/><wire x1="-10.160" y1="-10.160" x2="-10.160" y2="10.160" width="0.254" layer="94"/><text x="-10.16" y="11.2" size="1.778" layer="95">&gt;NAME</text><text x="-10.16" y="-13" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="MACHINE"><pin name="ZERO" x="5.080" y="5.080" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="CON" x="5.080" y="2.540" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="READY" x="5.080" y="0.000" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="5V" x="5.080" y="-2.540" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="GND" x="5.080" y="-5.080" visible="pin" length="middle" direction="pas" rot="R180"/><wire x1="-5.080" y1="7.620" x2="0.000" y2="7.620" width="0.254" layer="94"/><wire x1="0.000" y1="7.620" x2="0.000" y2="-7.620" width="0.254" layer="94"/><wire x1="0.000" y1="-7.620" x2="-5.080" y2="-7.620" width="0.254" layer="94"/><wire x1="-5.080" y1="-7.620" x2="-5.080" y2="7.620" width="0.254" layer="94"/><text x="-5.08" y="8.6" size="1.778" layer="95">&gt;NAME</text><text x="-5.08" y="-10.2" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="FLUID_LEVEL"><pin name="LEVEL" x="5.080" y="2.540" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="REFERENCE" x="5.080" y="0.000" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="GND" x="5.080" y="-2.540" visible="pin" length="middle" direction="pas" rot="R180"/><wire x1="-5.080" y1="5.080" x2="0.000" y2="5.080" width="0.254" layer="94"/><wire x1="0.000" y1="5.080" x2="0.000" y2="-5.080" width="0.254" layer="94"/><wire x1="0.000" y1="-5.080" x2="-5.080" y2="-5.080" width="0.254" layer="94"/><wire x1="-5.080" y1="-5.080" x2="-5.080" y2="5.080" width="0.254" layer="94"/><text x="-5.08" y="6.1" size="1.778" layer="95">&gt;NAME</text><text x="-5.08" y="-7.7" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="POWER"><pin name="5V" x="5.080" y="0.000" visible="pin" length="middle" direction="pas" rot="R180"/><pin name="GND" x="5.080" y="-2.540" visible="pin" length="middle" direction="pas" rot="R180"/><wire x1="-5.080" y1="2.540" x2="0.000" y2="2.540" width="0.254" layer="94"/><wire x1="0.000" y1="2.540" x2="0.000" y2="-5.080" width="0.254" layer="94"/><wire x1="0.000" y1="-5.080" x2="-5.080" y2="-5.080" width="0.254" layer="94"/><wire x1="-5.080" y1="-5.080" x2="-5.080" y2="2.540" width="0.254" layer="94"/><text x="-5.08" y="3.6" size="1.778" layer="95">&gt;NAME</text><text x="-5.08" y="-7.7" size="1.778" layer="96">&gt;VALUE</text></symbol>
<symbol name="LEDHDR"><pin name="RED" x="-5.080" y="6.350" visible="pin" length="middle" direction="pas" rot="R0"/><pin name="GREEN" x="-5.080" y="3.810" visible="pin" length="middle" direction="pas" rot="R0"/><pin name="BLUE" x="-5.080" y="1.270" visible="pin" length="middle" direction="pas" rot="R0"/><pin name="YELLOW" x="-5.080" y="-1.270" visible="pin" length="middle" direction="pas" rot="R0"/><pin name="WHITE" x="-5.080" y="-3.810" visible="pin" length="middle" direction="pas" rot="R0"/><pin name="GND" x="-5.080" y="-6.350" visible="pin" length="middle" direction="pas" rot="R0"/><wire x1="0.000" y1="8.890" x2="5.080" y2="8.890" width="0.254" layer="94"/><wire x1="5.080" y1="8.890" x2="5.080" y2="-8.890" width="0.254" layer="94"/><wire x1="5.080" y1="-8.890" x2="0.000" y2="-8.890" width="0.254" layer="94"/><wire x1="0.000" y1="-8.890" x2="0.000" y2="8.890" width="0.254" layer="94"/><text x="0" y="9.9" size="1.778" layer="95">&gt;NAME</text><text x="0" y="-11.5" size="1.778" layer="96">&gt;VALUE</text></symbol>
</symbols><devicesets>
<deviceset name="RESISTOR" prefix="R" uservalue="yes"><description>Resistor, 1/4 W axial</description><gates><gate name="G$1" symbol="R" x="0" y="0"/></gates><devices><device name="" package="AXIAL-0.4IN"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="LED" prefix="LED" uservalue="yes"><description>5 mm LED</description><gates><gate name="G$1" symbol="LED" x="0" y="0"/></gates><devices><device name="" package="LED-5MM"><connects><connect gate="G$1" pin="A" pad="A"/><connect gate="G$1" pin="C" pad="K"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="DIODE" prefix="D" uservalue="yes"><description>Small-signal diode (optional clamp)</description><gates><gate name="G$1" symbol="DIODE" x="0" y="0"/></gates><devices><device name="" package="DO35"><connects><connect gate="G$1" pin="A" pad="A"/><connect gate="G$1" pin="C" pad="C"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="CAP" prefix="C" uservalue="yes"><description>Capacitor, radial, 5.08 mm pitch</description><gates><gate name="G$1" symbol="C" x="0" y="0"/></gates><devices><device name="" package="CAP-RADIAL-5.08"><connects><connect gate="G$1" pin="1" pad="1"/><connect gate="G$1" pin="2" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="2N2222A" prefix="Q" uservalue="yes"><description>NPN, TO-92, pinout E-B-C</description><gates><gate name="G$1" symbol="NPN" x="0" y="0"/></gates><devices><device name="" package="TO92-EBC"><connects><connect gate="G$1" pin="E" pad="1"/><connect gate="G$1" pin="B" pad="2"/><connect gate="G$1" pin="C" pad="3"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="BS170" prefix="Q" uservalue="yes"><description>N-channel MOSFET, TO-92, pinout D-G-S</description><gates><gate name="G$1" symbol="NMOS" x="0" y="0"/></gates><devices><device name="" package="TO92-DGS"><connects><connect gate="G$1" pin="D" pad="1"/><connect gate="G$1" pin="G" pad="2"/><connect gate="G$1" pin="S" pad="3"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="XIAO_ESP32S3" prefix="U" uservalue="yes"><description>Seeed Studio XIAO ESP32-S3 (on female headers)</description><gates><gate name="G$1" symbol="XIAO" x="0" y="0"/></gates><devices><device name="" package="XIAO-THT"><connects><connect gate="G$1" pin="IO1" pad="1"/><connect gate="G$1" pin="IO2" pad="2"/><connect gate="G$1" pin="IO3" pad="3"/><connect gate="G$1" pin="IO4" pad="4"/><connect gate="G$1" pin="IO5" pad="5"/><connect gate="G$1" pin="IO6" pad="6"/><connect gate="G$1" pin="IO43" pad="7"/><connect gate="G$1" pin="5V" pad="8"/><connect gate="G$1" pin="GND" pad="9"/><connect gate="G$1" pin="3V3" pad="10"/><connect gate="G$1" pin="IO9" pad="11"/><connect gate="G$1" pin="IO8" pad="12"/><connect gate="G$1" pin="IO7" pad="13"/><connect gate="G$1" pin="IO44" pad="14"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="MACHINE_PORT" prefix="J" uservalue="yes"><description>Fog machine remote port leads: Zero (red), Con (white), Ready (blue), 5V (black), Gnd (green)</description><gates><gate name="G$1" symbol="MACHINE" x="0" y="0"/></gates><devices><device name="" package="HDR-1X5"><connects><connect gate="G$1" pin="ZERO" pad="1"/><connect gate="G$1" pin="CON" pad="2"/><connect gate="G$1" pin="READY" pad="3"/><connect gate="G$1" pin="5V" pad="4"/><connect gate="G$1" pin="GND" pad="5"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="DIN_PORT" prefix="J" uservalue="yes"><description>Optional 5-pin DIN socket, wired in parallel with the 1x5 remote port header. Fit one or the other</description><gates><gate name="G$1" symbol="MACHINE" x="0" y="0"/></gates><devices><device name="" package="DIN5-UXCELL-RA"><connects><connect gate="G$1" pin="ZERO" pad="3"/><connect gate="G$1" pin="CON" pad="4"/><connect gate="G$1" pin="READY" pad="2"/><connect gate="G$1" pin="5V" pad="1"/><connect gate="G$1" pin="GND" pad="5"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="FLUID_LEVEL_PORT" prefix="J" uservalue="yes"><description>Fluid level copper strips on the tank: level and reference, each through a 330 ohm series resistor to an ESP32-S3 touch pin. GND optional (chassis link fallback)</description><gates><gate name="G$1" symbol="FLUID_LEVEL" x="0" y="0"/></gates><devices><device name="" package="HDR-1X3"><connects><connect gate="G$1" pin="LEVEL" pad="1"/><connect gate="G$1" pin="REFERENCE" pad="2"/><connect gate="G$1" pin="GND" pad="3"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="POWER_PORT" prefix="J" uservalue="yes"><description>External 5V power in, through D2 to the XIAO 5V pad. Use it or USB-C</description><gates><gate name="G$1" symbol="POWER" x="0" y="0"/></gates><devices><device name="" package="HDR-1X2"><connects><connect gate="G$1" pin="5V" pad="1"/><connect gate="G$1" pin="GND" pad="2"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="SCHOTTKY" prefix="D" uservalue="yes"><description>Schottky diode, 1 A (1N5817): keeps an external 5V supply and USB-C from back-feeding each other</description><gates><gate name="G$1" symbol="DIODE" x="0" y="0"/></gates><devices><device name="" package="DO41"><connects><connect gate="G$1" pin="A" pad="A"/><connect gate="G$1" pin="C" pad="C"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
<deviceset name="LED_PANEL" prefix="J" uservalue="yes"><description>Header to front-panel LEDs</description><gates><gate name="G$1" symbol="LEDHDR" x="0" y="0"/></gates><devices><device name="" package="HDR-1X6"><connects><connect gate="G$1" pin="RED" pad="1"/><connect gate="G$1" pin="GREEN" pad="2"/><connect gate="G$1" pin="BLUE" pad="3"/><connect gate="G$1" pin="YELLOW" pad="4"/><connect gate="G$1" pin="WHITE" pad="5"/><connect gate="G$1" pin="GND" pad="6"/></connects><technologies><technology name=""/></technologies></device></devices></deviceset>
</devicesets></library></libraries>
<attributes/><variantdefs/><classes><class number="0" name="default" width="0" drill="0"/><class number="1" name="touch" width="0.25" drill="0"><clearance class="0" value="0.5"/></class><class number="2" name="power" width="0.5" drill="0"/></classes>
<parts>
<part name="U1" library="fog_controller" deviceset="XIAO_ESP32S3" device="" value="XIAO ESP32-S3"/>
<part name="J1" library="fog_controller" deviceset="MACHINE_PORT" device="" value="Remote port header (1x5)"/>
<part name="J2" library="fog_controller" deviceset="DIN_PORT" device="" value="DIN socket uxcell 5-pin right-angle (fit J1 or J2; DIN 1=5V 2=Ready 3=Zero 4=Con 5=Gnd)"/>
<part name="R9" library="fog_controller" deviceset="RESISTOR" device="" value="330"/>
<part name="R10" library="fog_controller" deviceset="RESISTOR" device="" value="100"/>
<part name="R11" library="fog_controller" deviceset="RESISTOR" device="" value="330"/>
<part name="R12" library="fog_controller" deviceset="RESISTOR" device="" value="330"/>
<part name="R13" library="fog_controller" deviceset="RESISTOR" device="" value="100"/>
<part name="LED1" library="fog_controller" deviceset="LED" device="" value="Red (heating)"/>
<part name="LED2" library="fog_controller" deviceset="LED" device="" value="Blue (ready)"/>
<part name="LED3" library="fog_controller" deviceset="LED" device="" value="Green (trigger)"/>
<part name="LED4" library="fog_controller" deviceset="LED" device="" value="Yellow (error)"/>
<part name="LED5" library="fog_controller" deviceset="LED" device="" value="White (power)"/>
<part name="R5" library="fog_controller" deviceset="RESISTOR" device="" value="10k"/>
<part name="Q1" library="fog_controller" deviceset="2N2222A" device="" value="2N2222A"/>
<part name="R6" library="fog_controller" deviceset="RESISTOR" device="" value="10k"/>
<part name="D1" library="fog_controller" deviceset="DIODE" device="" value="1N4148 (optional, not used)"/>
<part name="C1" library="fog_controller" deviceset="CAP" device="" value="optional, not used (GPIO6 filter)"/>
<part name="R7" library="fog_controller" deviceset="RESISTOR" device="" value="1k"/>
<part name="R8" library="fog_controller" deviceset="RESISTOR" device="" value="10k"/>
<part name="Q2" library="fog_controller" deviceset="BS170" device="" value="BS170"/>
<part name="R2" library="fog_controller" deviceset="RESISTOR" device="" value="5.1k"/>
<part name="R4" library="fog_controller" deviceset="RESISTOR" device="" value="10k"/>
<part name="R1" library="fog_controller" deviceset="RESISTOR" device="" value="5.1k"/>
<part name="R3" library="fog_controller" deviceset="RESISTOR" device="" value="10k"/>
<part name="R14" library="fog_controller" deviceset="RESISTOR" device="" value="330"/>
<part name="R15" library="fog_controller" deviceset="RESISTOR" device="" value="330"/>
<part name="J3" library="fog_controller" deviceset="FLUID_LEVEL_PORT" device="" value="Fluid level strips (1 LEVEL, 2 REFERENCE, 3 GND optional chassis)"/>
<part name="J4" library="fog_controller" deviceset="POWER_PORT" device="" value="External 5V power in (1 5V, 2 GND)"/>
<part name="D2" library="fog_controller" deviceset="SCHOTTKY" device="" value="1N5817"/>
</parts><sheets><sheet><plain>
<text x="-101.6" y="50.8" size="3.81" layer="97">Fog Machine Controller - GizmoGoody</text>
<text x="-101.6" y="45.72" size="1.778" layer="97">Remote port: Zero=red, Con=white, Ready=blue, 5V=black, Gnd=green (adapter cable colors). Q1/Q2 TO-92 pinouts: 2N2222A E-B-C, BS170 D-G-S. J1 (header) and J2 (DIN socket) are wired in parallel: fit one. D1 and C1 are optional and not used. LED1-5 left to right: red, blue, green, yellow, white. Fluid level: IO8 = level strip, IO9 = reference strip, each through 330 ohm to J3. Ready is on IO44 and power sense on IO43. J3 GND is optional (chassis link fallback). J4: optional external 5V power in, through D2 (1N5817) to the XIAO 5V pad; use it or USB-C.</text>
</plain><instances>
<instance part="U1" gate="G$1" x="0.000" y="0.000"/>
<instance part="J1" gate="G$1" x="109.220" y="0.000"/>
<instance part="J2" gate="G$1" x="109.220" y="-30.000"/>
<instance part="R9" gate="G$1" x="-60.960" y="25.400"/>
<instance part="R10" gate="G$1" x="-60.960" y="15.240"/>
<instance part="R11" gate="G$1" x="-60.960" y="5.080"/>
<instance part="R12" gate="G$1" x="-60.960" y="-5.080"/>
<instance part="R13" gate="G$1" x="-60.960" y="-15.240"/>
<instance part="LED1" gate="G$1" x="-93.980" y="25.400"/>
<instance part="LED2" gate="G$1" x="-93.980" y="15.240"/>
<instance part="LED3" gate="G$1" x="-93.980" y="5.080"/>
<instance part="LED4" gate="G$1" x="-93.980" y="-5.080"/>
<instance part="LED5" gate="G$1" x="-93.980" y="-15.240"/>
<instance part="R5" gate="G$1" x="-60.960" y="-45.720"/>
<instance part="Q1" gate="G$1" x="-35.560" y="-45.720"/>
<instance part="R6" gate="G$1" x="-10.160" y="-35.560"/>
<instance part="D1" gate="G$1" x="-60.960" y="-60.960"/>
<instance part="C1" gate="G$1" x="-10.160" y="-55.880"/>
<instance part="R7" gate="G$1" x="45.720" y="-40.640"/>
<instance part="R8" gate="G$1" x="45.720" y="-55.880"/>
<instance part="Q2" gate="G$1" x="76.200" y="-40.640"/>
<instance part="R2" gate="G$1" x="45.720" y="25.400"/>
<instance part="R4" gate="G$1" x="45.720" y="15.240"/>
<instance part="R1" gate="G$1" x="45.720" y="0.000"/>
<instance part="R3" gate="G$1" x="45.720" y="-10.160"/>
<instance part="R14" gate="G$1" x="80.000" y="-76.200"/>
<instance part="R15" gate="G$1" x="80.000" y="-86.360"/>
<instance part="J3" gate="G$1" x="109.220" y="-81.280"/>
<instance part="J4" gate="G$1" x="109.220" y="-101.600"/>
<instance part="D2" gate="G$1" x="80.000" y="-101.600"/>
</instances><busses/><nets>
<net name="LED_RED_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO1"/><wire x1="-15.240" y1="7.620" x2="-20.320" y2="7.620" width="0.1524" layer="91"/><label x="-20.320" y="7.620" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="R9" gate="G$1" pin="2"/><wire x1="-66.040" y1="25.400" x2="-71.120" y2="25.400" width="0.1524" layer="91"/><label x="-71.120" y="25.400" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LED_BLUE_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO2"/><wire x1="-15.240" y1="5.080" x2="-20.320" y2="5.080" width="0.1524" layer="91"/><label x="-20.320" y="5.080" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="R10" gate="G$1" pin="2"/><wire x1="-66.040" y1="15.240" x2="-71.120" y2="15.240" width="0.1524" layer="91"/><label x="-71.120" y="15.240" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LED_GREEN_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO3"/><wire x1="-15.240" y1="2.540" x2="-20.320" y2="2.540" width="0.1524" layer="91"/><label x="-20.320" y="2.540" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="R11" gate="G$1" pin="2"/><wire x1="-66.040" y1="5.080" x2="-71.120" y2="5.080" width="0.1524" layer="91"/><label x="-71.120" y="5.080" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LED_YELLOW_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO4"/><wire x1="-15.240" y1="0.000" x2="-20.320" y2="0.000" width="0.1524" layer="91"/><label x="-20.320" y="0.000" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="R12" gate="G$1" pin="2"/><wire x1="-66.040" y1="-5.080" x2="-71.120" y2="-5.080" width="0.1524" layer="91"/><label x="-71.120" y="-5.080" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LED_WHITE_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO5"/><wire x1="-15.240" y1="-2.540" x2="-20.320" y2="-2.540" width="0.1524" layer="91"/><label x="-20.320" y="-2.540" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="R13" gate="G$1" pin="2"/><wire x1="-66.040" y1="-15.240" x2="-71.120" y2="-15.240" width="0.1524" layer="91"/><label x="-71.120" y="-15.240" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="ZERO_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO6"/><wire x1="-15.240" y1="-5.080" x2="-20.320" y2="-5.080" width="0.1524" layer="91"/><label x="-20.320" y="-5.080" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="Q1" gate="G$1" pin="C"/><wire x1="-33.020" y1="-40.640" x2="-33.020" y2="-35.560" width="0.1524" layer="91"/><label x="-33.020" y="-35.560" size="1.27" layer="95" rot="R90" xref="no"/></segment>
<segment><pinref part="R6" gate="G$1" pin="2"/><wire x1="-5.080" y1="-35.560" x2="0.000" y2="-35.560" width="0.1524" layer="91"/><label x="0.000" y="-35.560" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="C1" gate="G$1" pin="1"/><wire x1="-5.080" y1="-55.880" x2="0.000" y2="-55.880" width="0.1524" layer="91"/><label x="0.000" y="-55.880" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="GND" class="0">
<segment><pinref part="U1" gate="G$1" pin="GND"/><wire x1="15.240" y1="5.080" x2="20.320" y2="5.080" width="0.1524" layer="91"/><label x="20.320" y="5.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="J1" gate="G$1" pin="GND"/><wire x1="114.300" y1="-5.080" x2="119.380" y2="-5.080" width="0.1524" layer="91"/><label x="119.380" y="-5.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="J3" gate="G$1" pin="GND"/><wire x1="114.300" y1="-83.820" x2="119.380" y2="-83.820" width="0.1524" layer="91"/><label x="119.380" y="-83.820" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="J4" gate="G$1" pin="GND"/><wire x1="114.300" y1="-104.140" x2="119.380" y2="-104.140" width="0.1524" layer="91"/><label x="119.380" y="-104.140" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED1" gate="G$1" pin="C"/><wire x1="-88.900" y1="25.400" x2="-83.820" y2="25.400" width="0.1524" layer="91"/><label x="-83.820" y="25.400" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED2" gate="G$1" pin="C"/><wire x1="-88.900" y1="15.240" x2="-83.820" y2="15.240" width="0.1524" layer="91"/><label x="-83.820" y="15.240" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED3" gate="G$1" pin="C"/><wire x1="-88.900" y1="5.080" x2="-83.820" y2="5.080" width="0.1524" layer="91"/><label x="-83.820" y="5.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED4" gate="G$1" pin="C"/><wire x1="-88.900" y1="-5.080" x2="-83.820" y2="-5.080" width="0.1524" layer="91"/><label x="-83.820" y="-5.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED5" gate="G$1" pin="C"/><wire x1="-88.900" y1="-15.240" x2="-83.820" y2="-15.240" width="0.1524" layer="91"/><label x="-83.820" y="-15.240" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="Q1" gate="G$1" pin="E"/><wire x1="-33.020" y1="-50.800" x2="-33.020" y2="-55.880" width="0.1524" layer="91"/><label x="-33.020" y="-55.880" size="1.27" layer="95" rot="R270" xref="no"/></segment>
<segment><pinref part="D1" gate="G$1" pin="A"/><wire x1="-66.040" y1="-60.960" x2="-71.120" y2="-60.960" width="0.1524" layer="91"/><label x="-71.120" y="-60.960" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="C1" gate="G$1" pin="2"/><wire x1="-15.240" y1="-55.880" x2="-20.320" y2="-55.880" width="0.1524" layer="91"/><label x="-20.320" y="-55.880" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="R8" gate="G$1" pin="1"/><wire x1="50.800" y1="-55.880" x2="55.880" y2="-55.880" width="0.1524" layer="91"/><label x="55.880" y="-55.880" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="Q2" gate="G$1" pin="S"/><wire x1="78.740" y1="-45.720" x2="78.740" y2="-50.800" width="0.1524" layer="91"/><label x="78.740" y="-50.800" size="1.27" layer="95" rot="R270" xref="no"/></segment>
<segment><pinref part="R4" gate="G$1" pin="1"/><wire x1="50.800" y1="15.240" x2="55.880" y2="15.240" width="0.1524" layer="91"/><label x="55.880" y="15.240" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R3" gate="G$1" pin="1"/><wire x1="50.800" y1="-10.160" x2="55.880" y2="-10.160" width="0.1524" layer="91"/><label x="55.880" y="-10.160" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="J2" gate="G$1" pin="GND"/><wire x1="114.300" y1="-35.080" x2="119.380" y2="-35.080" width="0.1524" layer="91"/><label x="119.380" y="-35.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="+3V3" class="0">
<segment><pinref part="U1" gate="G$1" pin="3V3"/><wire x1="15.240" y1="2.540" x2="20.320" y2="2.540" width="0.1524" layer="91"/><label x="20.320" y="2.540" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R6" gate="G$1" pin="1"/><wire x1="-15.240" y1="-35.560" x2="-20.320" y2="-35.560" width="0.1524" layer="91"/><label x="-20.320" y="-35.560" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="5V_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO43"/><wire x1="-15.240" y1="-7.620" x2="-20.320" y2="-7.620" width="0.1524" layer="91"/><label x="-20.320" y="-7.620" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="R1" gate="G$1" pin="1"/><wire x1="50.800" y1="0.000" x2="55.880" y2="0.000" width="0.1524" layer="91"/><label x="55.880" y="0.000" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R3" gate="G$1" pin="2"/><wire x1="40.640" y1="-10.160" x2="35.560" y2="-10.160" width="0.1524" layer="91"/><label x="35.560" y="-10.160" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="READY_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO44"/><wire x1="15.240" y1="-7.620" x2="20.320" y2="-7.620" width="0.1524" layer="91"/><label x="20.320" y="-7.620" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R2" gate="G$1" pin="1"/><wire x1="50.800" y1="25.400" x2="55.880" y2="25.400" width="0.1524" layer="91"/><label x="55.880" y="25.400" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R4" gate="G$1" pin="2"/><wire x1="40.640" y1="15.240" x2="35.560" y2="15.240" width="0.1524" layer="91"/><label x="35.560" y="15.240" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="CON_IO" class="0">
<segment><pinref part="U1" gate="G$1" pin="IO7"/><wire x1="15.240" y1="-5.080" x2="20.320" y2="-5.080" width="0.1524" layer="91"/><label x="20.320" y="-5.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R7" gate="G$1" pin="1"/><wire x1="40.640" y1="-40.640" x2="35.560" y2="-40.640" width="0.1524" layer="91"/><label x="35.560" y="-40.640" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="ZERO_IN" class="0">
<segment><pinref part="J1" gate="G$1" pin="ZERO"/><wire x1="114.300" y1="5.080" x2="119.380" y2="5.080" width="0.1524" layer="91"/><label x="119.380" y="5.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R5" gate="G$1" pin="1"/><wire x1="-66.040" y1="-45.720" x2="-71.120" y2="-45.720" width="0.1524" layer="91"/><label x="-71.120" y="-45.720" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="J2" gate="G$1" pin="ZERO"/><wire x1="114.300" y1="-24.920" x2="119.380" y2="-24.920" width="0.1524" layer="91"/><label x="119.380" y="-24.920" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="CON_OUT" class="0">
<segment><pinref part="J1" gate="G$1" pin="CON"/><wire x1="114.300" y1="2.540" x2="119.380" y2="2.540" width="0.1524" layer="91"/><label x="119.380" y="2.540" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="Q2" gate="G$1" pin="D"/><wire x1="78.740" y1="-35.560" x2="78.740" y2="-30.480" width="0.1524" layer="91"/><label x="78.740" y="-30.480" size="1.27" layer="95" rot="R90" xref="no"/></segment>
<segment><pinref part="J2" gate="G$1" pin="CON"/><wire x1="114.300" y1="-27.460" x2="119.380" y2="-27.460" width="0.1524" layer="91"/><label x="119.380" y="-27.460" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="READY_IN" class="0">
<segment><pinref part="J1" gate="G$1" pin="READY"/><wire x1="114.300" y1="0.000" x2="119.380" y2="0.000" width="0.1524" layer="91"/><label x="119.380" y="0.000" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R2" gate="G$1" pin="2"/><wire x1="40.640" y1="25.400" x2="35.560" y2="25.400" width="0.1524" layer="91"/><label x="35.560" y="25.400" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="J2" gate="G$1" pin="READY"/><wire x1="114.300" y1="-30.000" x2="119.380" y2="-30.000" width="0.1524" layer="91"/><label x="119.380" y="-30.000" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="5V_IN" class="0">
<segment><pinref part="J1" gate="G$1" pin="5V"/><wire x1="114.300" y1="-2.540" x2="119.380" y2="-2.540" width="0.1524" layer="91"/><label x="119.380" y="-2.540" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R1" gate="G$1" pin="2"/><wire x1="40.640" y1="0.000" x2="35.560" y2="0.000" width="0.1524" layer="91"/><label x="35.560" y="0.000" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="J2" gate="G$1" pin="5V"/><wire x1="114.300" y1="-32.540" x2="119.380" y2="-32.540" width="0.1524" layer="91"/><label x="119.380" y="-32.540" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="LED_RED_ANODE" class="0">
<segment><pinref part="R9" gate="G$1" pin="1"/><wire x1="-55.880" y1="25.400" x2="-50.800" y2="25.400" width="0.1524" layer="91"/><label x="-50.800" y="25.400" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED1" gate="G$1" pin="A"/><wire x1="-99.060" y1="25.400" x2="-104.140" y2="25.400" width="0.1524" layer="91"/><label x="-104.140" y="25.400" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LED_BLUE_ANODE" class="0">
<segment><pinref part="R10" gate="G$1" pin="1"/><wire x1="-55.880" y1="15.240" x2="-50.800" y2="15.240" width="0.1524" layer="91"/><label x="-50.800" y="15.240" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED2" gate="G$1" pin="A"/><wire x1="-99.060" y1="15.240" x2="-104.140" y2="15.240" width="0.1524" layer="91"/><label x="-104.140" y="15.240" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LED_GREEN_ANODE" class="0">
<segment><pinref part="R11" gate="G$1" pin="1"/><wire x1="-55.880" y1="5.080" x2="-50.800" y2="5.080" width="0.1524" layer="91"/><label x="-50.800" y="5.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED3" gate="G$1" pin="A"/><wire x1="-99.060" y1="5.080" x2="-104.140" y2="5.080" width="0.1524" layer="91"/><label x="-104.140" y="5.080" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LED_YELLOW_ANODE" class="0">
<segment><pinref part="R12" gate="G$1" pin="1"/><wire x1="-55.880" y1="-5.080" x2="-50.800" y2="-5.080" width="0.1524" layer="91"/><label x="-50.800" y="-5.080" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED4" gate="G$1" pin="A"/><wire x1="-99.060" y1="-5.080" x2="-104.140" y2="-5.080" width="0.1524" layer="91"/><label x="-104.140" y="-5.080" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LED_WHITE_ANODE" class="0">
<segment><pinref part="R13" gate="G$1" pin="1"/><wire x1="-55.880" y1="-15.240" x2="-50.800" y2="-15.240" width="0.1524" layer="91"/><label x="-50.800" y="-15.240" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="LED5" gate="G$1" pin="A"/><wire x1="-99.060" y1="-15.240" x2="-104.140" y2="-15.240" width="0.1524" layer="91"/><label x="-104.140" y="-15.240" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="ZERO_BASE" class="0">
<segment><pinref part="R5" gate="G$1" pin="2"/><wire x1="-55.880" y1="-45.720" x2="-50.800" y2="-45.720" width="0.1524" layer="91"/><label x="-50.800" y="-45.720" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="Q1" gate="G$1" pin="B"/><wire x1="-40.640" y1="-45.720" x2="-45.720" y2="-45.720" width="0.1524" layer="91"/><label x="-45.720" y="-45.720" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="D1" gate="G$1" pin="C"/><wire x1="-55.880" y1="-60.960" x2="-50.800" y2="-60.960" width="0.1524" layer="91"/><label x="-50.800" y="-60.960" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="CON_GATE" class="0">
<segment><pinref part="R7" gate="G$1" pin="2"/><wire x1="50.800" y1="-40.640" x2="55.880" y2="-40.640" width="0.1524" layer="91"/><label x="55.880" y="-40.640" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R8" gate="G$1" pin="2"/><wire x1="40.640" y1="-55.880" x2="35.560" y2="-55.880" width="0.1524" layer="91"/><label x="35.560" y="-55.880" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="Q2" gate="G$1" pin="G"/><wire x1="71.120" y1="-40.640" x2="66.040" y2="-40.640" width="0.1524" layer="91"/><label x="66.040" y="-40.640" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="LEVEL_IO" class="1">
<segment><pinref part="U1" gate="G$1" pin="IO8"/><wire x1="15.240" y1="-2.540" x2="20.320" y2="-2.540" width="0.1524" layer="91"/><label x="20.320" y="-2.540" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R14" gate="G$1" pin="2"/><wire x1="85.080" y1="-76.200" x2="90.160" y2="-76.200" width="0.1524" layer="91"/><label x="90.160" y="-76.200" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="REFERENCE_IO" class="1">
<segment><pinref part="U1" gate="G$1" pin="IO9"/><wire x1="15.240" y1="0.000" x2="20.320" y2="0.000" width="0.1524" layer="91"/><label x="20.320" y="0.000" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="R15" gate="G$1" pin="2"/><wire x1="85.080" y1="-86.360" x2="90.160" y2="-86.360" width="0.1524" layer="91"/><label x="90.160" y="-86.360" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="LEVEL_IN" class="1">
<segment><pinref part="R14" gate="G$1" pin="1"/><wire x1="74.920" y1="-76.200" x2="69.840" y2="-76.200" width="0.1524" layer="91"/><label x="69.840" y="-76.200" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="J3" gate="G$1" pin="LEVEL"/><wire x1="114.300" y1="-78.740" x2="119.380" y2="-78.740" width="0.1524" layer="91"/><label x="119.380" y="-78.740" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="REFERENCE_IN" class="1">
<segment><pinref part="R15" gate="G$1" pin="1"/><wire x1="74.920" y1="-86.360" x2="69.840" y2="-86.360" width="0.1524" layer="91"/><label x="69.840" y="-86.360" size="1.27" layer="95" rot="R180" xref="no"/></segment>
<segment><pinref part="J3" gate="G$1" pin="REFERENCE"/><wire x1="114.300" y1="-81.280" x2="119.380" y2="-81.280" width="0.1524" layer="91"/><label x="119.380" y="-81.280" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
<net name="POWER_IN" class="2">
<segment><pinref part="J4" gate="G$1" pin="5V"/><wire x1="114.300" y1="-101.600" x2="119.380" y2="-101.600" width="0.1524" layer="91"/><label x="119.380" y="-101.600" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="D2" gate="G$1" pin="A"/><wire x1="74.920" y1="-101.600" x2="69.840" y2="-101.600" width="0.1524" layer="91"/><label x="69.840" y="-101.600" size="1.27" layer="95" rot="R180" xref="no"/></segment>
</net>
<net name="+5V" class="2">
<segment><pinref part="D2" gate="G$1" pin="C"/><wire x1="85.080" y1="-101.600" x2="90.160" y2="-101.600" width="0.1524" layer="91"/><label x="90.160" y="-101.600" size="1.27" layer="95" rot="R0" xref="no"/></segment>
<segment><pinref part="U1" gate="G$1" pin="5V"/><wire x1="15.240" y1="7.620" x2="20.320" y2="7.620" width="0.1524" layer="91"/><label x="20.320" y="7.620" size="1.27" layer="95" rot="R0" xref="no"/></segment>
</net>
</nets></sheet></sheets></schematic></drawing></eagle>