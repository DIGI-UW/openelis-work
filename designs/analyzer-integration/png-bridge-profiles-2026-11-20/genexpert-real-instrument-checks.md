# GeneXpert: two checks on a real instrument

Decided 30 Nov 2026: settle both on a real GeneXpert before the HL7 profile ships and before the shipped
ASTM profile's order setting is changed. The CPHL training server already has a GeneXpert sending ASTM
results, so it is the natural place. Needs: someone at the instrument, someone with shell access to the
server (as for the port changes in September), and an OpenELIS Global Admin.

## Check 1: which framing does GeneXpert HL7 use?

Question: Cepheid 301-2002 Rev E says HL7 runs over the ASTM E1381 lower layer (ENQ, STX frames, checksums,
EOT). OGC-336 says MLLP (start byte 0x0B, end bytes 0x1C 0x0D). The Bridge accepts HL7 only over MLLP.

1. On the server, start a capture on the Bridge's HL7 listener port before changing anything:
   `sudo tcpdump -i any -s 0 -w gx-hl7.pcap port <HL7 port>`.
2. On the GeneXpert, switch the LIS protocol from ASTM to HL7 and point it at the server's HL7 port.
   Write down the ASTM settings first so they can be put back.
3. Upload one finished result (any assay, a test or QC cartridge, not a patient).
4. Stop the capture and switch the GeneXpert back to ASTM.
5. Read the first bytes the instrument sent (`tcpdump -r gx-hl7.pcap -X | head -40`):
   - starts with `0b` and ends a message with `1c 0d`: **MLLP**. The Bridge can take it; keep the capture as
     the first HL7 fixture for the profile.
   - starts with `05` (ENQ), then `02` (STX) frames: **E1381 framing**. The Bridge needs HL7 over its ASTM
     lower layer before the HL7 profile can work; add that to OGC-1685.
6. Also keep the Bridge log lines for that minute (`docker logs --since 10m openelis-analyzer-bridge`).

## Check 2: does GeneXpert accept an order the LIS sends unasked?

Question: the shipped `cepheid-genexpert-astm` profile says `outboundOrders: true`, so OpenELIS offers
Two-way and can push an order. Cepheid 301-2002 section 6.2.5 says unsolicited orders are rejected; orders
only reach the instrument as answers to its own query (OGC-573).

1. With the GeneXpert on ASTM and set to Two-way in OpenELIS (Analyzers, the analyzer's Connect step), create
   a test order for a GeneXpert assay on a test sample with a made-up lab number.
2. Send it to the analyzer from OpenELIS, and watch the GeneXpert's LIS screen and the Bridge log.
3. Record which happens:
   - **The order appears on the GeneXpert:** the profile is right; note the software version.
   - **The GeneXpert rejects it or ignores it:** the shipped profile should say `outboundOrders: false`
     until the Bridge can answer the instrument's own query (OGC-1685, H7). That change is a new revision
     of the shipped profile.
4. Delete the test order afterwards.

## Report back

For each check: the outcome, the GeneXpert software version (Help, About), the Bridge image tag, and the
capture or log lines. Attach them to OGC-1685.
