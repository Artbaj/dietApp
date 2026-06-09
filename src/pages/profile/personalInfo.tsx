import React, { useState, useEffect } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  FormControl,
  FormLabel,
  Input,
  Button,
  IconButton,
  Container,
  SimpleGrid,
  InputGroup,
  InputRightAddon,
  useToast,
  Select,
} from "@chakra-ui/react";
import { FaChevronLeft, FaSave } from "react-icons/fa";
import { useRouter } from "next/router";
import { motion } from "framer-motion";

const MotionBox = motion.create(Box);

const EditInfo = () => {
  const router = useRouter();
  const toast = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    nickname: "",
    weight_kg: "",
    height_cm: "",
    birth_date: "",
    activity_level: "",
    goal: "",
    sex: "",
    tdee: 0, // Dodane pole na zapotrzebowanie z backendu
  });

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch("http://localhost:8000/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setFormData({
          nickname: data.nickname,
          weight_kg: String(data.weight_kg),
          height_cm: String(data.height_cm),
          birth_date: data.birth_date,
          activity_level: data.activity_level,
          goal: data.goal,
          sex: data.sex,
          tdee: data.tdee || 0, // Pobieramy zaktualizowane TDEE
        });
      }
    };
    fetchUser();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:8000/users/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          weight_kg: parseFloat(formData.weight_kg),
          height_cm: parseFloat(formData.height_cm),
          activity_level: formData.activity_level,
          goal: formData.goal,
        }),
      });
      if (!res.ok) throw new Error();
      toast({
        title: "Profil zaktualizowany",
        status: "success",
        duration: 2000,
        position: "top",
      });
      router.back();
    } catch {
      toast({ title: "Błąd zapisu", status: "error", duration: 3000, position: "top" });
    } finally {
      setIsSaving(false);
    }
  };

  // Wyliczanie BMI w locie na podstawie wpisanych danych
  const weightNum = parseFloat(formData.weight_kg);
  const heightM = parseFloat(formData.height_cm) / 100;
  const bmi = weightNum > 0 && heightM > 0 ? (weightNum / (heightM * heightM)).toFixed(1) : "--";

  const animatedBg = {
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%), 
      radial-gradient(ellipse at 70% 60%, #c3e060 0%, rgba(195, 224, 96, 0) 90%), 
      radial-gradient(ellipse at 30% 30%, #c3e060 0%, rgba(195, 224, 96, 0) 60%), 
      radial-gradient(ellipse at bottom left, #00a3cb 0%, rgba(0, 163, 203, 0) 70%), 
      linear-gradient(135deg, rgba(18, 46, 119, 0) 0%, rgba(18, 46, 119, 0) 75%, #122e77 100%), 
      linear-gradient(to right, #625793 0%, #d55d64 35%, #e49129 65%, #c0671c 100%)
    `,
    backgroundBlendMode: "lighten,saturation,screen,color-dodge,multiply",
  };

  const glassInputStyle = {
    bg: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "white",
    fontSize: "sm",
    fontWeight: "600",
    _focus: {
      borderColor: "#00E5FF",
      boxShadow: "0 0 15px rgba(0, 229, 255, 0.3)",
    },
    borderRadius: "xl",
  };

  const glassVariant = {
    bg: "rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(20px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "24px",
  };

  const readOnlyStyle = {
    color: "white",
    fontWeight: "700",
    fontSize: "sm",
    px: 4,
    py: 3,
    bg: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.05)",
    borderRadius: "xl",
  };

  return (
    <Box minH="100vh" position="relative" overflow="hidden" bg="#0f0c29">
      <MotionBox
        position="fixed"
        inset="-10%"
        zIndex={0}
        filter="blur(60px)"
        opacity={0.5}
        {...animatedBg}
        animate={{ x: [-10, 10, -10], y: [-10, 15, -10] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />

      <Container maxW="container.md" pt={6} pb={10} position="relative" zIndex={1}>
        <HStack mb={8} spacing={4}>
          <IconButton
            icon={<FaChevronLeft />}
            aria-label="Back"
            variant="ghost"
            color="white"
            onClick={() => router.back()}
            rounded="full"
          />
          <Heading size="md" color="white" fontWeight="900">
            Dane Osobowe
          </Heading>
        </HStack>

        <VStack spacing={8} align="stretch">
          {/* Sekcja — WYNIKI (BMI & Zapotrzebowanie) */}
          <Box>
            <Text fontWeight="900" fontSize="10px" color="#c3e060" ml={4} mb={3} letterSpacing="3px">
              TWOJE WYNIKI
            </Text>
            <Box {...glassVariant} p={6}>
              <SimpleGrid columns={2} spacing={6}>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="#00E5FF" letterSpacing="2px">
                    BMI
                  </FormLabel>
                  <Text {...readOnlyStyle}>{bmi}</Text>
                </FormControl>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="#00E5FF" letterSpacing="2px">
                    ZAPOTRZEBOWANIE
                  </FormLabel>
                  <Text {...readOnlyStyle}>{Math.round(formData.tdee)} kcal</Text>
                </FormControl>
              </SimpleGrid>
            </Box>
          </Box>

          {/* Sekcja — dane tylko do odczytu */}
          <Box>
            <Text fontWeight="900" fontSize="10px" color="whiteAlpha.500" ml={4} mb={3} letterSpacing="3px">
              INFORMACJE PODSTAWOWE
            </Text>
            <Box {...glassVariant} p={6}>
              <VStack spacing={6}>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="whiteAlpha.500" letterSpacing="2px">
                    NICKNAME
                  </FormLabel>
                  <Text {...readOnlyStyle}>{formData.nickname}</Text>
                </FormControl>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="whiteAlpha.500" letterSpacing="2px">
                    PŁEĆ
                  </FormLabel>
                  <Text {...readOnlyStyle}>
                    {formData.sex === "male" ? "Mężczyzna" : "Kobieta"}
                  </Text>
                </FormControl>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="whiteAlpha.500" letterSpacing="2px">
                    DATA URODZENIA
                  </FormLabel>
                  <Text {...readOnlyStyle}>{formData.birth_date}</Text>
                </FormControl>
              </VStack>
            </Box>
          </Box>

          {/* Sekcja — dane edytowalne */}
          <Box>
            <Text fontWeight="900" fontSize="10px" color="#FF9100" ml={4} mb={3} letterSpacing="3px">
              STATYSTYKI FIZYCZNE I CEL
            </Text>
            <Box {...glassVariant} p={6}>
              <SimpleGrid columns={2} spacing={6}>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="whiteAlpha.500">
                    WAGA
                  </FormLabel>
                  <InputGroup>
                    <Input
                      name="weight_kg"
                      value={formData.weight_kg}
                      onChange={handleChange}
                      {...glassInputStyle}
                    />
                    <InputRightAddon bg="whiteAlpha.100" color="whiteAlpha.600" border="none">
                      kg
                    </InputRightAddon>
                  </InputGroup>
                </FormControl>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="whiteAlpha.500">
                    WZROST
                  </FormLabel>
                  <InputGroup>
                    <Input
                      name="height_cm"
                      value={formData.height_cm}
                      onChange={handleChange}
                      {...glassInputStyle}
                    />
                    <InputRightAddon bg="whiteAlpha.100" color="whiteAlpha.600" border="none">
                      cm
                    </InputRightAddon>
                  </InputGroup>
                </FormControl>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="whiteAlpha.500">
                    AKTYWNOŚĆ
                  </FormLabel>
                  <Select
                    name="activity_level"
                    value={formData.activity_level}
                    onChange={(e) => setFormData((prev) => ({ ...prev, activity_level: e.target.value }))}
                    {...glassInputStyle}
                    sx={{ "> option": { bg: "gray.800" } }}
                  >
                    <option value="sedentary">Brak</option>
                    <option value="light">Lekka</option>
                    <option value="moderate">Umiarkowana</option>
                    <option value="active">Wysoka</option>
                    <option value="very_active">Bardzo wysoka</option>
                  </Select>
                </FormControl>
                <FormControl>
                  <FormLabel fontWeight="900" fontSize="10px" color="whiteAlpha.500">
                    CEL
                  </FormLabel>
                  <Select
                    name="goal"
                    value={formData.goal}
                    onChange={(e) => setFormData((prev) => ({ ...prev, goal: e.target.value }))}
                    {...glassInputStyle}
                    sx={{ "> option": { bg: "gray.800" } }}
                  >
                    <option value="loss">Redukcja</option>
                    <option value="maintain">Utrzymanie</option>
                    <option value="gain">Masa</option>
                  </Select>
                </FormControl>
              </SimpleGrid>
            </Box>
          </Box>

          <Button
            leftIcon={<FaSave />}
            bg="#c3e060"
            color="#0f0c29"
            size="lg"
            h="60px"
            rounded="2xl"
            _hover={{ bg: "#d4ed7d", transform: "translateY(-2px)" }}
            isLoading={isSaving}
            onClick={handleSave}
            fontWeight="900"
            textTransform="uppercase"
          >
            Zapisz zmiany
          </Button>
        </VStack>
      </Container>
    </Box>
  );
};

export default EditInfo;