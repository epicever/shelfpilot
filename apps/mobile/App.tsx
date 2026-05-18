import React, { useMemo, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import {
  can,
  createReceipt,
  detectInventoryConflict,
  floorZones,
  formatMoney,
  getCustomerStockStatus,
  orders,
  products,
  receiptText,
  staffUsers,
  stockStatusLabel,
  tenants,
  type OfflineInventoryDraft,
  type Role
} from "@retail/core";

const tenant = tenants[0];
const activeOrder = orders[0];

export default function App() {
  const [mode, setMode] = useState<"cashier" | "stocking">("cashier");
  const [role, setRole] = useState<Role>("cashier");
  const [barcode, setBarcode] = useState("");
  const [offlineDrafts, setOfflineDrafts] = useState<OfflineInventoryDraft[]>([]);
  const receipt = createReceipt(activeOrder, tenant.name);

  const pickPath = useMemo(() => {
    return activeOrder.lines.map((line) => {
      const product = products.find((candidate) => candidate.id === line.productId)!;
      const zone = floorZones.find((candidate) => candidate.id === product.floorZoneId)!;
      return { line, product, zone };
    });
  }, []);

  function queueCount(productId: string) {
    setOfflineDrafts((drafts) => [
      ...drafts,
      {
        id: `draft-${Date.now()}`,
        tenantId: tenant.id,
        productId,
        previousVersion: 1,
        newQuantity: Math.max(0, (products.find((product) => product.id === productId)?.stockOnHand ?? 0) - 1),
        note: "Queued mobile cycle count",
        createdAt: new Date().toISOString()
      }
    ]);
  }

  const hasConflict = offlineDrafts.some((draft) =>
    detectInventoryConflict(draft, { productId: draft.productId, version: 2, quantity: 1, updatedAt: new Date().toISOString() })
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.mark}><Text style={styles.markText}>GV</Text></View>
          <View>
            <Text style={styles.title}>Retail Companion</Text>
            <Text style={styles.subtle}>{tenant.name}</Text>
          </View>
        </View>

        <View style={styles.segment}>
          <TouchableOpacity style={[styles.segmentButton, mode === "cashier" && styles.segmentActive]} onPress={() => setMode("cashier")}>
            <Text style={styles.segmentText}>Cashier</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.segmentButton, mode === "stocking" && styles.segmentActive]} onPress={() => setMode("stocking")}>
            <Text style={styles.segmentText}>Stocking</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Role</Text>
          <View style={styles.roleRow}>
            {(["cashier", "stocker", "manager"] as Role[]).map((candidate) => (
              <TouchableOpacity key={candidate} style={[styles.chip, role === candidate && styles.chipActive]} onPress={() => setRole(candidate)}>
                <Text>{candidate}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {mode === "cashier" ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Quick checkout</Text>
            <Text style={styles.subtle}>Tap to Pay / Stripe Terminal token is requested from the Cloudflare API at payment time.</Text>
            <Text style={styles.total}>{formatMoney(activeOrder.totalCents)}</Text>
            <TouchableOpacity disabled={!can(role, "payments:checkout")} style={[styles.primaryButton, !can(role, "payments:checkout") && styles.disabled]}>
              <Text style={styles.primaryText}>Collect payment</Text>
            </TouchableOpacity>
            <Text style={styles.receipt}>{receiptText(receipt)}</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Barcode pairing</Text>
            <TextInput value={barcode} onChangeText={setBarcode} placeholder="Scan or type barcode" style={styles.input} />
            <TouchableOpacity disabled={!can(role, "inventory:write")} style={[styles.primaryButton, !can(role, "inventory:write") && styles.disabled]}>
              <Text style={styles.primaryText}>Pair to selected product</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Pickup pick path</Text>
          {pickPath.map(({ line, product, zone }) => (
            <View style={styles.pickRow} key={line.productId}>
              <View>
                <Text style={styles.pickName}>{line.quantity} x {line.name}</Text>
                <Text style={styles.subtle}>{zone.aisle} / {zone.label} / {line.substitution.replaceAll("-", " ")}</Text>
              </View>
              <TouchableOpacity style={styles.smallButton}>
                <Text>Scan</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Offline inventory queue</Text>
          {products.map((product) => (
            <View style={styles.pickRow} key={product.id}>
              <View>
                <Text style={styles.pickName}>{product.name}</Text>
                <Text style={styles.subtle}>{stockStatusLabel(getCustomerStockStatus(product))}</Text>
              </View>
              <TouchableOpacity disabled={!can(role, "inventory:write")} style={styles.smallButton} onPress={() => queueCount(product.id)}>
                <Text>Queue count</Text>
              </TouchableOpacity>
            </View>
          ))}
          <Text style={hasConflict ? styles.warning : styles.subtle}>
            {offlineDrafts.length} queued edits. {hasConflict ? "Conflict detected during simulated sync." : "Ready to sync when online."}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f4f2ec" },
  container: { padding: 18, gap: 14 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  mark: { width: 48, height: 48, borderRadius: 8, backgroundColor: "#17483f", alignItems: "center", justifyContent: "center" },
  markText: { color: "#fff", fontWeight: "900" },
  title: { fontSize: 28, fontWeight: "900", color: "#16211f" },
  subtle: { color: "#65716d", lineHeight: 20 },
  segment: { flexDirection: "row", backgroundColor: "#fff", borderRadius: 8, padding: 4 },
  segmentButton: { flex: 1, alignItems: "center", padding: 12, borderRadius: 7 },
  segmentActive: { backgroundColor: "#f0b44c" },
  segmentText: { fontWeight: "800" },
  card: { backgroundColor: "#fff", borderRadius: 8, padding: 16, gap: 12, borderWidth: 1, borderColor: "#dedbd2" },
  label: { fontWeight: "800", color: "#65716d" },
  roleRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderColor: "#dedbd2", borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 },
  chipActive: { backgroundColor: "#d9eadf", borderColor: "#17483f" },
  sectionTitle: { fontSize: 21, fontWeight: "900", color: "#16211f" },
  total: { fontSize: 42, fontWeight: "900", color: "#17483f" },
  primaryButton: { backgroundColor: "#17483f", borderRadius: 8, padding: 14, alignItems: "center" },
  disabled: { opacity: 0.42 },
  primaryText: { color: "#fff", fontWeight: "900" },
  receipt: { backgroundColor: "#16211f", color: "#fff", padding: 14, borderRadius: 8, lineHeight: 19 },
  input: { borderWidth: 1, borderColor: "#dedbd2", borderRadius: 8, padding: 12 },
  pickRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#efede6" },
  pickName: { fontWeight: "900", color: "#16211f" },
  smallButton: { backgroundColor: "#f4f2ec", borderRadius: 8, paddingVertical: 9, paddingHorizontal: 12 },
  warning: { color: "#9f3327", fontWeight: "800" }
});

