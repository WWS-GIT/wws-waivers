import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';
import type { WaiverSession, BoatType, WaiverSignature } from '@/types';

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    textAlign: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#0066cc',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 5,
    color: '#666',
  },
  section: {
    marginTop: 15,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  label: {
    width: '40%',
    fontWeight: 'bold',
  },
  value: {
    width: '60%',
  },
  waiverText: {
    marginTop: 10,
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#f9f9f9',
    border: '1px solid #ddd',
    lineHeight: 1.5,
  },
  signatureSection: {
    marginTop: 20,
    marginBottom: 20,
    padding: 15,
    border: '1px solid #ddd',
    backgroundColor: '#f9f9f9',
  },
  signatureImage: {
    width: 300,
    height: 100,
    marginTop: 10,
    border: '1px solid #ccc',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 9,
    color: '#999',
    borderTop: '1px solid #ddd',
    paddingTop: 10,
  },
  timestamp: {
    fontSize: 9,
    color: '#666',
    marginTop: 5,
  },
});

interface WaiverPDFProps {
  session: WaiverSession;
  boatType: BoatType;
  signatures: WaiverSignature[];
}

export const WaiverPDF: React.FC<WaiverPDFProps> = ({ session, boatType, signatures }) => {
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/St_Thomas',
    });
  };

  // Strip HTML tags from waiver template for plain text display
  const stripHtml = (html: string) => {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Wharfside Watersports</Text>
          <Text style={styles.subtitle}>US Virgin Islands Boat Rental Waiver</Text>
          <Text style={styles.subtitle}>Session ID: {session.id}</Text>
        </View>

        {/* Session Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rental Information</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Boat Type:</Text>
            <Text style={styles.value}>{boatType.name}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Captain:</Text>
            <Text style={styles.value}>
              {session.captain_first_name} {session.captain_last_name}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Total Guests:</Text>
            <Text style={styles.value}>{session.guest_count}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>{formatDate(session.created_at)}</Text>
          </View>
        </View>

        {/* Training Completion */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Training Completion</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Video Training:</Text>
            <Text style={styles.value}>
              {session.video_completed ? 'Completed' : 'Not Completed'}
            </Text>
          </View>
          {session.video_completed_at && (
            <View style={styles.row}>
              <Text style={styles.label}>Completed At:</Text>
              <Text style={styles.value}>{formatDate(session.video_completed_at)}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Quiz Score:</Text>
            <Text style={styles.value}>{session.quiz_score}%</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Quiz Status:</Text>
            <Text style={styles.value}>{session.quiz_passed ? 'PASSED' : 'Not Passed'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Quiz Attempts:</Text>
            <Text style={styles.value}>{session.quiz_attempts}</Text>
          </View>
        </View>

        {/* Insurance Coverage */}
        {session.insurance_completed && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Insurance Coverage</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Insurance Status:</Text>
              <Text style={[
                styles.value,
                { color: session.insurance_accepted ? '#10b981' : '#dc2626', fontWeight: 'bold' }
              ]}>
                {session.insurance_accepted ? 'ACCEPTED' : 'DECLINED'}
              </Text>
            </View>
            {session.insurance_accepted && session.insurance_cost && (
              <>
                <View style={styles.row}>
                  <Text style={styles.label}>Insurance Cost:</Text>
                  <Text style={styles.value}>
                    ${parseFloat(session.insurance_cost.toString()).toFixed(2)}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Deductible:</Text>
                  <Text style={styles.value}>
                    ${parseFloat(session.insurance_deductible?.toString() || '0').toFixed(2)}
                  </Text>
                </View>
              </>
            )}
            {!session.insurance_accepted && (
              <View style={styles.row}>
                <Text style={[styles.value, { color: '#dc2626', fontStyle: 'italic' }]}>
                  Renter declined insurance and accepts full financial responsibility for all damage.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Waiver Text */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Waiver Agreement</Text>
          <View style={styles.waiverText}>
            <Text>{stripHtml(boatType.waiver_template)}</Text>
          </View>
        </View>

        {/* Signatures */}
        {signatures.map((signature, index) => (
          <View key={signature.id} style={styles.signatureSection} break={index > 0}>
            <Text style={styles.sectionTitle}>
              {signature.guest_number === 1 ? 'Captain' : `Guest ${signature.guest_number}`} Signature
            </Text>
            <View style={styles.row}>
              <Text style={styles.label}>Full Name:</Text>
              <Text style={styles.value}>{signature.full_name}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Signed At:</Text>
              <Text style={styles.value}>{formatDate(signature.signed_at)}</Text>
            </View>
            {signature.signature_data && (
              <Image
                src={signature.signature_data}
                style={styles.signatureImage}
              />
            )}
            {signature.ip_address && (
              <Text style={styles.timestamp}>IP Address: {signature.ip_address}</Text>
            )}
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Wharfside Watersports - US Virgin Islands</Text>
          <Text>This waiver is legally binding. Keep for your records.</Text>
          <Text style={styles.timestamp}>Generated: {formatDate(new Date())}</Text>
        </View>
      </Page>
    </Document>
  );
};
